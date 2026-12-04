import React, { createContext, useContext, useEffect, useState } from 'react';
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
import { doc, onSnapshot, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, isFirebaseConfigured, OperationType } from '../lib/firebase';
import { seedInitialCatalogToFirestore } from '../services/firestoreService';
import type { AccountType, UserProfile, UserRole } from '../types/domain';
import { BOOTSTRAPPED_OWNER_EMAIL, canUserAccessAdmin, isSuperAdminUser } from '../utils/propertyLogic';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    accountType: AccountType;
    avatarUrl?: string;
  }) => Promise<void>;
  sendVerification: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updateOwnProfile: (updates: {
    fullName: string;
    phone?: string;
    accountType?: AccountType;
    avatarUrl?: string;
    bio?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const userRef = doc(db, 'users', user.uid);
      unsubProfile = onSnapshot(
        userRef,
        async (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            const mapped: UserProfile = {
              uid: snap.id,
              fullName: String(data.fullName || user.displayName || 'Member'),
              email: String(data.email || user.email || ''),
              phone: data.phone ? String(data.phone) : '',
              accountType: (data.accountType || 'buyer') as AccountType,
              role: (data.role || 'visitor') as UserRole,
              status: data.status === 'suspended' ? 'suspended' : 'active',
              avatarUrl: data.avatarUrl ? String(data.avatarUrl) : user.photoURL || '',
              bio: data.bio ? String(data.bio) : '',
              emailVerified: Boolean(user.emailVerified),
              createdAt:
                data.createdAt instanceof Timestamp
                  ? data.createdAt.toDate().toISOString()
                  : String(data.createdAt || new Date().toISOString()),
              updatedAt:
                data.updatedAt instanceof Timestamp
                  ? data.updatedAt.toDate().toISOString()
                  : String(data.updatedAt || new Date().toISOString()),
            };
            setProfile(mapped);
            setLoading(false);
          } else if (user.emailVerified) {
            const isOwnerEmail =
              (user.email || '').toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL;
            const initialRole: UserRole = isOwnerEmail ? 'super_admin' : 'owner';
            const initialType: AccountType = isOwnerEmail ? 'super_admin' : 'owner';

            try {
              await setDoc(userRef, {
                uid: user.uid,
                fullName: (user.displayName || user.email?.split('@')[0] || 'Taqwa Member').slice(0, 120),
                email: (user.email || '').slice(0, 180),
                phone: '',
                accountType: initialType,
                role: initialRole,
                status: 'active',
                avatarUrl: user.photoURL || '',
                bio: '',
                emailVerified: true,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
              if (isOwnerEmail) {
                await seedInitialCatalogToFirestore(user.uid, user.email || undefined);
              }
            } catch (err) {
              console.warn('Could not auto-create user profile:', err);
              setLoading(false);
            }
          } else {
            // Unverified email/password user before verification link click
            setProfile({
              uid: user.uid,
              fullName: user.displayName || 'Pending Verification',
              email: user.email || '',
              phone: '',
              accountType: 'buyer',
              role: 'visitor',
              status: 'active',
              avatarUrl: user.photoURL || '',
              emailVerified: false,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
            setLoading(false);
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const registerWithEmail = async (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    accountType: AccountType;
    avatarUrl?: string;
  }) => {
    const cred = await createUserWithEmailAndPassword(
      auth,
      params.email.trim(),
      params.password
    );
    await updateProfile(cred.user, {
      displayName: params.fullName.trim(),
      photoURL: params.avatarUrl || undefined,
    });
    await sendEmailVerification(cred.user);

    const safeType: AccountType =
      params.accountType === 'buyer' || params.accountType === 'owner' || params.accountType === 'agent'
        ? params.accountType
        : 'owner';
    // Prevent self-assignment of admin/staff roles; agent applications start with 'owner' role until staff approval
    const safeRole: UserRole = safeType === 'buyer' ? 'visitor' : 'owner';

    if (cred.user.emailVerified) {
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        fullName: params.fullName.trim().slice(0, 120),
        email: params.email.trim().slice(0, 180),
        phone: params.phone.trim().slice(0, 40),
        accountType: safeType,
        role: safeRole,
        status: 'active',
        avatarUrl: (params.avatarUrl || '').slice(0, 500),
        bio: '',
        emailVerified: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  };

  const sendVerification = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const requestPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const updateOwnProfile = async (updates: {
    fullName: string;
    phone?: string;
    accountType?: AccountType;
    avatarUrl?: string;
    bio?: string;
  }) => {
    if (!firebaseUser || !profile) throw new Error('Authentication required.');
    if (!firebaseUser.emailVerified) {
      throw new Error('Please verify your email address before saving profile changes.');
    }

    const safeAccountType: AccountType =
      updates.accountType && ['buyer', 'owner', 'agent'].includes(updates.accountType)
        ? updates.accountType
        : profile.accountType;

    const path = `users/${firebaseUser.uid}`;
    try {
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        uid: firebaseUser.uid,
        fullName: updates.fullName.trim().slice(0, 120),
        email: profile.email,
        phone: (updates.phone ?? profile.phone ?? '').trim().slice(0, 40),
        accountType: profile.role === 'super_admin' || profile.role === 'staff' ? profile.accountType : safeAccountType,
        role: profile.role,
        status: profile.status,
        avatarUrl: (updates.avatarUrl ?? profile.avatarUrl ?? '').slice(0, 500),
        bio: (updates.bio ?? profile.bio ?? '').slice(0, 1000),
        emailVerified: firebaseUser.emailVerified,
        createdAt: Timestamp.fromDate(new Date(profile.createdAt)),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const isAdmin = canUserAccessAdmin(
    profile?.role,
    firebaseUser?.email,
    firebaseUser?.emailVerified
  );
  const isSuperAdmin = isSuperAdminUser(
    profile?.role,
    firebaseUser?.email,
    firebaseUser?.emailVerified
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        isAdmin,
        isSuperAdmin,
        signInWithGoogle,
        loginWithEmail,
        registerWithEmail,
        sendVerification,
        requestPasswordReset,
        updateOwnProfile,
        logout,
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
