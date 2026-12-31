'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { SafeUser } from '@/lib/types';
import type { OAuthProviderPublic } from '@/lib/oauth';
import { useTheme } from './ThemeProvider';

export interface AuthProviderAvailability {
  configured: boolean;
  google: boolean;
  github: boolean;
  emailPassword: boolean;
  emailOtp: boolean;
  signup: boolean;
}

interface PublicPlatformConfig {
  siteName: string;
  rootDomain: string;
  defaultCurrency: string;
  registrationEnabled: boolean;
  allowMerchants: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  globalBannerEnabled: boolean;
  globalBannerText: string;
  cloudflareConfigured: boolean;
  authProviders: AuthProviderAvailability;
}

interface AuthContextValue {
  user: SafeUser | null;
  loading: boolean;
  authProviders: AuthProviderAvailability;
  oauthProviders: OAuthProviderPublic[];
  platformConfig: PublicPlatformConfig | null;
  bookmarkedStoreIds: string[];
  likedStoreIds: string[];
  myStoreId: string | null;
  myStoreSubdomain: string | null;
  refreshAuth: () => Promise<void>;
  setUser: (u: SafeUser | null) => void;
  logout: () => Promise<void>;
}

const EMPTY_PROVIDERS: AuthProviderAvailability = {
  configured: false,
  google: false,
  github: false,
  emailPassword: false,
  emailOtp: false,
  signup: false,
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  authProviders: EMPTY_PROVIDERS,
  oauthProviders: [],
  platformConfig: null,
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
  const [authProviders, setAuthProviders] = useState<AuthProviderAvailability>(EMPTY_PROVIDERS);
  const [oauthProviders, setOAuthProviders] = useState<OAuthProviderPublic[]>([]);
  const [platformConfig, setPlatformConfig] = useState<PublicPlatformConfig | null>(null);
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
        setAuthProviders(
          data.authProviders || (data.platformConfig && data.platformConfig.authProviders) || EMPTY_PROVIDERS
        );
        setOAuthProviders(Array.isArray(data.oauthProviders) ? data.oauthProviders : []);
        setPlatformConfig(data.platformConfig || null);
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
        authProviders,
        oauthProviders,
        platformConfig,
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
