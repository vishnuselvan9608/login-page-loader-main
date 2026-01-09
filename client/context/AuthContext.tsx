import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole } from '@/types';
import { auth } from '@/firebaseConfig';
import { signInAnonymously, signOut } from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (role: UserRole) => Promise<void>;
  loginWithCredentials: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = '@construction_erp_user';

const roleNames: Record<UserRole, string> = {
  admin: 'Administrator',
  engineer: 'Engineer',
  supervisor: 'Supervisor',
  client: 'Client',
  vendor: 'Vendor',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (role: UserRole) => {
    const newUser: User = {
      role,
      name: roleNames[role],
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setUser(newUser);
    // Ensure Firebase auth session for Firestore rules (request.auth != null)
    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
    } catch (e) {
      console.warn('Firebase anonymous sign-in failed:', e);
    }
  };

  // Default development credentials for quick login (username -> { password, role })
  const defaultCredentials: Record<string, { password: string; role: UserRole }> = {
    admin: { password: 'admin123', role: 'admin' },
    engineer: { password: 'engineer123', role: 'engineer' },
    client: { password: 'client123', role: 'client' },
    vendor: { password: 'vendor123', role: 'vendor' },
  };

  const loginWithCredentials = async (username: string, password: string) => {
    const cred = defaultCredentials[username.toLowerCase()];
    if (!cred) {
      throw new Error('Invalid username or password');
    }
    if (cred.password !== password) {
      throw new Error('Invalid username or password');
    }

    // Reuse the existing role-based login after credentials check
    await login(cred.role);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Firebase sign-out failed:', e);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, loginWithCredentials, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
