'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { SafeUser } from '@/lib/types';
import { useTheme } from './ThemeProvider';

interface AuthContextValue {
  user: SafeUser | null;
  loading: boolean;
  googleEnabled: boolean;
  bookmarkedStoreIds: string[];
  likedStoreIds: string[];
  myStoreId: string | null;
  myStoreSubdomain: string | null;
  refreshAuth: () => Promise<void>;
  setUser: (u: SafeUser | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  googleEnabled: false,
  bookmarkedStoreIds: [],
  likedStoreIds: [],
  myStoreId: null,
  myStoreSubdomain: null,
  refreshAuth: async () => {},
  setUser: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { applyThemeSilently } = useTheme();
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [bookmarkedStoreIds, setBookmarkedStoreIds] = useState<string[]>([]);
  const [likedStoreIds, setLikedStoreIds] = useState<string[]>([]);
  const [myStoreId, setMyStoreId] = useState<string | null>(null);
  const [myStoreSubdomain, setMyStoreSubdomain] = useState<string | null>(null);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        if (data.user?.preferredTheme) {
          applyThemeSilently(data.user.preferredTheme);
        }
        setGoogleEnabled(Boolean(data.googleEnabled));
        setBookmarkedStoreIds(data.bookmarkedStoreIds || []);
        setLikedStoreIds(data.likedStoreIds || []);
        setMyStoreId(data.myStoreId || null);
        setMyStoreSubdomain(data.myStoreSubdomain || null);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [applyThemeSilently]);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setBookmarkedStoreIds([]);
    setLikedStoreIds([]);
    setMyStoreId(null);
    setMyStoreSubdomain(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        googleEnabled,
        bookmarkedStoreIds,
        likedStoreIds,
        myStoreId,
        myStoreSubdomain,
        refreshAuth,
        setUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
