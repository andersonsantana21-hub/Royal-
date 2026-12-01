import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { getUserProfile, upsertUserProfile } from '../services/firestoreService';
import type { UserProfile } from '../types';

export const BOOTSTRAP_ADMIN_EMAILS = [
  'andersonsantana21@gmail.com',
  'andercapo0908@gmail.com',
] as const;

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return BOOTSTRAP_ADMIN_EMAILS.some((allowed) => allowed === normalized);
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  hasPasswordProvider: boolean;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (params: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    state?: string;
  }) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  sendVerification: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [hasPasswordProvider, setHasPasswordProvider] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadUserState = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setProfile(null);
      setIsAdmin(false);
      setHasPasswordProvider(false);
      setLoading(false);
      return;
    }

    try {
      const usesPassword = firebaseUser.providerData.some((p) => p.providerId === 'password');
      setHasPasswordProvider(usesPassword);

      const isBootstrap =
        firebaseUser.emailVerified && isBootstrapAdminEmail(firebaseUser.email);
      let adminDocActive = false;
      try {
        const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
        adminDocActive =
          adminSnap.exists() && adminSnap.data()?.active === true && firebaseUser.emailVerified;
      } catch {
        adminDocActive = false;
      }
      setIsAdmin(Boolean(isBootstrap || adminDocActive));

      const userProf = await getUserProfile(firebaseUser.uid);
      setProfile(userProf);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      void loadUserState(u);
    });
    return () => unsub();
  }, [loadUserState]);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    if (cred.user) {
      await upsertUserProfile({
        uid: cred.user.uid,
        name: cred.user.displayName || 'Cliente Royal Car',
        email: cred.user.email || '',
      });
      await loadUserState(cred.user);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await loadUserState(cred.user);
  };

  const registerWithEmail = async (params: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    state?: string;
  }) => {
    const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
    await updateProfile(cred.user, { displayName: params.name.trim() });
    await upsertUserProfile({
      uid: cred.user.uid,
      name: params.name,
      email: params.email,
      phone: params.phone,
      city: params.city,
      state: params.state,
    });
    await loadUserState(cred.user);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const sendVerification = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    setHasPasswordProvider(false);
  };

  const refreshProfile = async () => {
    if (user) {
      await user.reload();
      await loadUserState(auth.currentUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        hasPasswordProvider,
        loading,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        resetPassword,
        sendVerification,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser utilizado dentro de AuthProvider');
  return ctx;
}
