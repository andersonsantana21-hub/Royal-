import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import appletConfig from '../../firebase-applet-config.json';

function hasValidEnvFirebaseConfig(): boolean {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;
  return (
    typeof apiKey === 'string' &&
    apiKey.startsWith('AIza') &&
    typeof projectId === 'string' &&
    projectId.length >= 4 &&
    typeof appId === 'string' &&
    appId.includes(':')
  );
}

const useEnvFallback = !appletConfig.projectId && hasValidEnvFirebaseConfig();

export const firebaseConfig = {
  apiKey: useEnvFallback ? import.meta.env.VITE_FIREBASE_API_KEY : appletConfig.apiKey,
  authDomain: useEnvFallback ? import.meta.env.VITE_FIREBASE_AUTH_DOMAIN : appletConfig.authDomain,
  projectId: useEnvFallback ? import.meta.env.VITE_FIREBASE_PROJECT_ID : appletConfig.projectId,
  storageBucket: useEnvFallback
    ? import.meta.env.VITE_FIREBASE_STORAGE_BUCKET
    : appletConfig.storageBucket,
  messagingSenderId: useEnvFallback
    ? import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID
    : appletConfig.messagingSenderId,
  appId: useEnvFallback ? import.meta.env.VITE_FIREBASE_APP_ID : appletConfig.appId,
  firestoreDatabaseId: useEnvFallback
    ? import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID
    : appletConfig.firestoreDatabaseId,
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestore() {
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
      },
      dbId
    );
  } catch {
    return getFirestore(app, dbId);
  }
}

export const db = createFirestore();
export const auth = getAuth(app);
export const storage = getStorage(app);

async function testConnection() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  const probe = async () => {
    await getDocFromServer(doc(db, 'settings', 'general'));
  };

  try {
    await probe();
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      try {
        await probe();
      } catch (retryError) {
        if (
          retryError instanceof Error &&
          retryError.message.includes('the client is offline') &&
          (typeof navigator === 'undefined' || navigator.onLine !== false)
        ) {
          console.warn(
            'Conexão com o Firestore temporariamente indisponível; operando com reconexão automática.'
          );
        }
      }
    }
  }
}

void testConnection();
