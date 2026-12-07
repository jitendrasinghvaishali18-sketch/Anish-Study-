import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { LIMITS, sanitizeText } from '../lib/validation';
import { BOOTSTRAPPED_ADMIN_EMAIL, TARGET_TRACK_OPTIONS, UserProfile } from '../types/study';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  isSuspended: boolean;
  signInWithGoogle: (targetTrack?: string) => Promise<{ isAdminUser: boolean }>;
  signUpWithEmail: (
    name: string,
    email: string,
    password: string,
    targetTrack: string,
  ) => Promise<{ needsVerification: boolean }>;
  signInWithEmail: (email: string, password: string) => Promise<{ isAdminUser: boolean }>;
  logout: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshUserState: () => Promise<void>;
  sendResetPasswordEmail: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function resolveAdminStatus(firebaseUser: User): Promise<boolean> {
  if (!firebaseUser.emailVerified) return false;
  if (firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

async function syncUserProfile(
  firebaseUser: User,
  preferredTrack?: string,
  adminFlag?: boolean,
): Promise<UserProfile | null> {
  if (!firebaseUser.emailVerified) {
    return null;
  }
  const path = `users/${firebaseUser.uid}`;
  try {
    const ref = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const profileData = {
      uid: firebaseUser.uid,
      email: sanitizeText(firebaseUser.email || 'student@anishstudy.in', LIMITS.email.max),
      displayName: sanitizeText(
        firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
        LIMITS.displayName.max,
      ),
      role: 'student' as const,
      status: 'active' as const,
      targetTrack: sanitizeText(preferredTrack || TARGET_TRACK_OPTIONS[1], LIMITS.targetTrack.max),
      photoUrl: sanitizeText(firebaseUser.photoURL || '', LIMITS.photoUrl.max),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (!adminFlag) {
      await setDoc(ref, profileData);
      const created = await getDoc(ref);
      return created.exists() ? (created.data() as UserProfile) : (profileData as UserProfile);
    }

    await setDoc(ref, profileData);
    return profileData as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const hydrateUser = useCallback(async (firebaseUser: User | null, preferredTrack?: string) => {
    if (!firebaseUser) {
      setUser(null);
      setUserProfile(null);
      setIsAdmin(false);
      setAuthReady(true);
      return { isAdminUser: false };
    }

    setUser(firebaseUser);
    const adminFlag = await resolveAdminStatus(firebaseUser);
    setIsAdmin(adminFlag);

    if (firebaseUser.emailVerified) {
      const profile = await syncUserProfile(firebaseUser, preferredTrack, adminFlag);
      setUserProfile(profile);
    } else {
      setUserProfile(null);
    }
    setAuthReady(true);
    return { isAdminUser: adminFlag };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      void hydrateUser(firebaseUser);
    });
    return unsubscribe;
  }, [hydrateUser]);

  const signInWithGoogle = useCallback(
    async (targetTrack?: string) => {
      const result = await signInWithPopup(auth, googleProvider);
      return hydrateUser(result.user, targetTrack);
    },
    [hydrateUser],
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string, targetTrack: string) => {
      const cleanName = sanitizeText(name, LIMITS.displayName.max);
      const cleanEmail = sanitizeText(email, LIMITS.email.max);
      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cleanName) {
        await updateProfile(credential.user, { displayName: cleanName });
      }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('anish_pending_track', targetTrack);
      }
      await sendEmailVerification(credential.user);
      await hydrateUser(credential.user, targetTrack);
      return { needsVerification: !credential.user.emailVerified };
    },
    [hydrateUser],
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const pendingTrack =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('anish_pending_track') || undefined
          : undefined;
      return hydrateUser(credential.user, pendingTrack);
    },
    [hydrateUser],
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
    setIsAdmin(false);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const refreshUserState = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      const pendingTrack =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('anish_pending_track') || undefined
          : undefined;
      await hydrateUser(auth.currentUser, pendingTrack);
    }
  }, [hydrateUser]);

  const sendResetPasswordEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const isSuspended = Boolean(userProfile && userProfile.status === 'suspended');

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        userProfile,
        isAdmin,
        isSuspended,
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        logout,
        resendVerificationEmail,
        refreshUserState,
        sendResetPasswordEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
