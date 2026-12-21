import React, { createContext, useContext, useState } from 'react';
import { authService } from '@/src/services/authService';
import { AuthSession, User, UserPreferences } from '@/src/types/auth';

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  preferences: UserPreferences;
  loginDemo: (email?: string) => AuthSession;
  loginWithCredentials: (
    identifier: string,
    password: string
  ) => Promise<{ ok: true; session: AuthSession } | { ok: false; error: string }>;
  loginWithGoogle: (payload: { email: string; name?: string }) => AuthSession;
  registerAccount: (payload: {
    name: string;
    username: string;
    email: string;
    workspaceName: string;
    password: string;
  }) => Promise<{ ok: true; session: AuthSession } | { ok: false; error: string }>;
  signupDemo: (payload: { name: string; email: string; workspaceName: string }) => AuthSession;
  updateUser: (partial: Partial<User>) => void;
  updatePreferences: (partial: Partial<UserPreferences>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => authService.getSession());
  const [preferences, setPreferences] = useState<UserPreferences>(() => authService.getPreferences());

  const loginDemo = (email?: string) => {
    const next = authService.loginDemo(email);
    setSession(next);
    return next;
  };

  const loginWithCredentials = async (identifier: string, password: string) => {
    const result = await authService.loginWithCredentials(identifier, password);
    if (result.ok) {
      setSession(result.session);
    }
    return result;
  };

  const loginWithGoogle = (payload: { email: string; name?: string }) => {
    const next = authService.loginWithGoogle(payload);
    setSession(next);
    return next;
  };

  const registerAccount = async (payload: {
    name: string;
    username: string;
    email: string;
    workspaceName: string;
    password: string;
  }) => {
    const result = await authService.registerAccount(payload);
    if (result.ok) {
      setSession(result.session);
    }
    return result;
  };

  const signupDemo = (payload: { name: string; email: string; workspaceName: string }) => {
    const next = authService.signupDemo(payload);
    setSession(next);
    return next;
  };

  const updateUser = (partial: Partial<User>) => {
    const next = authService.updateUser(partial);
    if (next) setSession(next);
  };

  const updatePreferences = (partial: Partial<UserPreferences>) => {
    const next = authService.savePreferences({ ...preferences, ...partial });
    setPreferences(next);
  };

  const logout = () => {
    authService.logout();
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session),
        preferences,
        loginDemo,
        loginWithCredentials,
        loginWithGoogle,
        registerAccount,
        signupDemo,
        updateUser,
        updatePreferences,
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
