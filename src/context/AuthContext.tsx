import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut as fbSignOut } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { DEMO_COLLEGE_ID, DEMO_COLLEGE_NAME, DEMO_USERS } from '../data/campusSeed';
import type { UserProfile, UserRole } from '../types/campus';

interface AuthContextValue {
  user: UserProfile | null;
  isDemoMode: boolean;
  isAuthenticated: boolean;
  firebaseReady: boolean;
  loading: boolean;
  loginAsDemo: (role: UserRole) => void;
  loginWithGoogle: () => Promise<void>;
  updateCurrentUser: (patch: Partial<UserProfile>) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_STORAGE_KEY = 'campuspulse_demo_session_v1';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved === 'signed_out') return null;
      if (saved) {
        const parsed = JSON.parse(saved) as UserProfile;
        if (parsed && parsed.role && parsed.uid) return parsed;
      }
    } catch {
      // ignore
    }
    return DEMO_USERS.admin;
  });

  const [isDemoMode, setIsDemoMode] = useState<boolean>(!isFirebaseConfigured || true);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setIsDemoMode(false);
        setUser({
          uid: fbUser.uid,
          collegeId: DEMO_COLLEGE_ID,
          collegeName: DEMO_COLLEGE_NAME,
          name: fbUser.displayName || 'Campus Member',
          email: fbUser.email || 'user@campuspulse.edu',
          role: 'student',
          designation: 'Verified Campus Account',
          departmentId: 'dept-cs',
          departmentName: 'Computer Science & Engineering',
          avatarKey: 'student_lead',
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const persistDemoUser = (profile: UserProfile | null) => {
    try {
      if (!profile) {
        localStorage.setItem(AUTH_STORAGE_KEY, 'signed_out');
      } else {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
      }
    } catch {
      // ignore
    }
  };

  const loginAsDemo = (role: UserRole) => {
    const demoProfile = { ...DEMO_USERS[role] };
    setIsDemoMode(true);
    setUser(demoProfile);
    persistDemoUser(demoProfile);
  };

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase credentials are not configured in environment variables.');
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } finally {
      setLoading(false);
    }
  };

  const updateCurrentUser = (patch: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      if (isDemoMode) persistDemoUser(updated);
      return updated;
    });
  };

  const logout = async () => {
    if (!isDemoMode && auth) {
      await fbSignOut(auth);
    }
    setUser(null);
    persistDemoUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isDemoMode,
        isAuthenticated: user !== null,
        firebaseReady: isFirebaseConfigured,
        loading,
        loginAsDemo,
        loginWithGoogle,
        updateCurrentUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
