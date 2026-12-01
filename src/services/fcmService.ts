import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { db, firebaseConfig } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';

export interface FcmRegistrationResult {
  status: 'registered' | 'permission_denied' | 'unsupported' | 'vapid_missing' | 'error';
  token?: string;
  message: string;
}

function getFirebasePublicConfig() {
  return {
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
  };
}

export async function registerAdminFcmNotifications(
  userId: string
): Promise<FcmRegistrationResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      status: 'unsupported',
      message: 'Este navegador não suporta notificações push.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      status: 'permission_denied',
      message: 'Permissão de notificação negada no navegador.',
    };
  }

  const supported = await isSupported().catch(() => false);
  if (!supported || !('serviceWorker' in navigator)) {
    return {
      status: 'unsupported',
      message: 'Notificações em tempo real no painel ativas (FCM indisponível neste dispositivo).',
    };
  }

  try {
    const swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    const swActive = swRegistration.active || swRegistration.installing || swRegistration.waiting;
    if (swActive) {
      swActive.postMessage({ type: 'INIT_FCM', config: getFirebasePublicConfig() });
    }

    const rawVapid = import.meta.env.VITE_FIREBASE_VAPID_KEY;
    const vapidKey =
      typeof rawVapid === 'string' && rawVapid.trim().length >= 40 ? rawVapid.trim() : '';
    if (!vapidKey) {
      return {
        status: 'vapid_missing',
        message:
          'Notificações do navegador ativadas! Para push em segundo plano via FCM, configure uma chave VAPID Web Push válida em VITE_FIREBASE_VAPID_KEY.',
      };
    }

    const messaging = getMessaging();
    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: swRegistration,
    });

    if (!token) {
      return {
        status: 'error',
        message: 'Não foi possível gerar o token FCM deste dispositivo.',
      };
    }

    const tokenDocId = `fcm_${userId.slice(0, 24)}_${token.slice(0, 20).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    try {
      await setDoc(doc(db, 'admin_tokens', tokenDocId), {
        userId,
        token: token.slice(0, 512),
        platform: navigator.userAgent.slice(0, 58),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admin_tokens/${tokenDocId}`);
    }

    return {
      status: 'registered',
      token,
      message: 'Push FCM ativado neste dispositivo com sucesso.',
    };
  } catch (err: unknown) {
    return {
      status: 'error',
      message:
        err instanceof Error
          ? `Notificações locais ativas (FCM aguardando configuração: ${err.message})`
          : 'Notificações locais ativas.',
    };
  }
}

export async function subscribeForegroundFcmMessages(
  onPayload: (payload: { title: string; body: string }) => void
): Promise<() => void> {
  const supported = await isSupported().catch(() => false);
  if (!supported) return () => {};
  try {
    const messaging = getMessaging();
    return onMessage(messaging, (payload) => {
      onPayload({
        title: payload.notification?.title || 'Novo Lead — Royal Car Manaus',
        body: payload.notification?.body || 'Uma nova proposta comercial chegou.',
      });
    });
  } catch {
    return () => {};
  }
}

export async function triggerBrowserLeadNotification(params: {
  title: string;
  body: string;
  url?: string;
}) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration('/firebase-messaging-sw.js');
      if (reg) {
        await reg.showNotification(params.title, {
          body: params.body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          data: { url: params.url || '/admin' },
        });
        return;
      }
    }
    new Notification(params.title, {
      body: params.body,
      icon: '/pwa-192x192.png',
    });
  } catch {
    // Ignore browser notification failure when tab is blocked
  }
}
