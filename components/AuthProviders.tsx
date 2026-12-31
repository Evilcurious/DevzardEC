'use client';

import React from 'react';
import { useAuth } from './AuthProvider';
import type { OAuthProviderPublic } from '@/lib/oauth';

export function GoogleIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function GitHubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

export function AppleIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

export function MicrosoftIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="1" width="10" height="10" fill="#F25022" />
      <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
      <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
      <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
    </svg>
  );
}

export function DiscordIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#5865F2" aria-hidden="true">
      <path d="M20.317 4.369A19.79 19.79 0 0 0 15.885 3c-.2.36-.43.844-.59 1.227a18.27 18.27 0 0 0-5.59 0A12.6 12.6 0 0 0 9.1 3a19.74 19.74 0 0 0-4.43 1.37C2.07 9.04 1.36 13.6 1.77 18.14a19.9 19.9 0 0 0 6.07 3.08c.49-.67.93-1.39 1.3-2.14-.71-.26-1.4-.57-2.05-.93l.51-.41c1.62.74 3.4 1.16 5.23 1.2a19.9 19.9 0 0 0 5.24-3.08c.48.75.9 1.47 1.29 2.14.93.34 1.9.55 2.88.6.2-.7.38-1.43.52-2.18a14.4 14.4 0 0 1-2.2-1.07l.42.34a13.2 13.2 0 0 0 11.2 0l.42-.34c-.67.4-1.38.74-2.2 1.07.14.75.33 1.48.52 2.18.98-.05 1.95-.26 2.88-.6a19.84 19.84 0 0 0 5.24 3.08 19.8 19.8 0 0 0 6.08-3.08c.48-5.18-.69-9.69-2.88-13.77zM8.02 15.42c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.2 0 2.17 1.1 2.15 2.42 0 1.34-.96 2.42-2.15 2.42zm7.96 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.2 0 2.17 1.1 2.15 2.42 0 1.34-.95 2.42-2.15 2.42z" />
    </svg>
  );
}

export function SlackIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="2" width="4" height="9" fill="#36C5F0" rx="1.5" />
      <rect x="2" y="9" width="9" height="4" fill="#36C5F0" rx="1.5" />
      <rect x="13" y="13" width="9" height="4" fill="#2EB67D" rx="1.5" />
      <rect x="13" y="2" width="4" height="9" fill="#ECB22E" rx="1.5" />
      <rect x="2" y="13" width="9" height="4" fill="#E01E5A" rx="1.5" />
      <rect x="9" y="13" width="4" height="9" fill="#ECB22E" rx="1.5" />
    </svg>
  );
}

export function GitLabIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m23.6 9.6-.03-.09-3.43-8.55a.94.94 0 0 0-.9-.57.93.93 0 0 0-.95.6l-2.2 5.45H7.05L4.85 1.29a.94.94 0 0 0-.9-.57.93.93 0 0 0-.95.6L.47 9.5l-.03.1a6.1 6.1 0 0 0 2.2 7.05l.01.01.03.02 5.55 4.18 2.74 2.06 1.69 1.29a1.04 1.04 0 0 0 1.23 0l1.69-1.29 2.74-2.06 5.58-4.2.01-.01a6.1 6.1 0 0 0 2.2-7.05z" />
    </svg>
  );
}

export function BitbucketIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.14 8.45a2.5 2.5 0 0 0-2.5-2.5H4.76a2.5 2.5 0 0 0 0 5h11.3v6.12a2.5 2.5 0 0 0 5 0V8.45z" />
    </svg>
  );
}

export function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
    </svg>
  );
}

export function TwitterIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644z" />
    </svg>
  );
}

export function OidcIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ProviderIcon({ id, className }: { id: string; className?: string }) {
  switch (id) {
    case 'google':
      return <GoogleIcon className={className} />;
    case 'github':
      return <GitHubIcon className={className} />;
    case 'apple':
      return <AppleIcon className={className} />;
    case 'microsoft':
      return <MicrosoftIcon className={className} />;
    case 'discord':
      return <DiscordIcon className={className} />;
    case 'slack':
      return <SlackIcon className={className} />;
    case 'gitlab':
      return <GitLabIcon className={className} />;
    case 'bitbucket':
      return <BitbucketIcon className={className} />;
    case 'facebook':
      return <FacebookIcon className={className} />;
    case 'twitter':
      return <TwitterIcon className={className} />;
    default:
      return <OidcIcon className={className} />;
  }
}

function ProviderButton({
  provider,
  onClick,
}: {
  provider: OAuthProviderPublic;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-dz-border-strong bg-dz-surface px-4 py-2.5 text-sm font-semibold text-dz-text shadow-sm transition hover:bg-dz-elevated active:scale-[0.99]"
    >
      <span style={{ color: provider.color }}>
        <ProviderIcon id={provider.id} className="h-4 w-4" />
      </span>
      <span>Continue with {provider.label}</span>
    </button>
  );
}

/**
 * Renders a sign-in button for every configured OAuth / OIDC provider.
 * A provider is shown when it is configured through the generic flow
 * (credentials managed in Devzard) OR through Supabase Auth (Google/GitHub).
 */
export function OAuthButtons() {
  const { oauthProviders } = useAuth();

  if (!oauthProviders || oauthProviders.length === 0) return null;

  const start = (id: string) => {
    window.location.href = `/api/auth/oauth?provider=${encodeURIComponent(id)}`;
  };

  return (
    <div className="space-y-2.5">
      {oauthProviders.map((p) => (
        <ProviderButton
          key={p.id}
          provider={p}
          onClick={() => start(p.id)}
        />
      ))}
    </div>
  );
}

/**
 * Backwards-compatible alias. Existing login/register pages import
 * SupabaseAuthButtons; it now renders the full OAuth provider set.
 */
export function SupabaseAuthButtons(_props?: {
  googleLabel?: string;
  githubLabel?: string;
}) {
  return <OAuthButtons />;
}
