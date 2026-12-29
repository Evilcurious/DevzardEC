'use client';

import React from 'react';
import { useAuth } from './AuthProvider';
import { useToast } from './ToastProvider';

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

function ProviderButton({
  enabled,
  onClick,
  icon,
  label,
}: {
  enabled: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-dz-border-strong bg-dz-surface px-4 py-2.5 text-sm font-semibold text-dz-text shadow-sm transition hover:bg-dz-elevated active:scale-[0.99]"
    >
      {icon}
      <span>{label}</span>
      {!enabled && (
        <span className="rounded-full border border-dz-border bg-dz-elevated px-2 py-0.5 text-[10px] font-semibold text-dz-muted">
          Disabled
        </span>
      )}
    </button>
  );
}

/**
 * Google + GitHub sign-in buttons backed by Supabase Auth.
 * Renders nothing when Supabase Auth is not configured.
 */
export function SupabaseAuthButtons({
  googleLabel = 'Continue with Google',
  githubLabel = 'Continue with GitHub',
}: {
  googleLabel?: string;
  githubLabel?: string;
}) {
  const { authProviders } = useAuth();
  const { toast } = useToast();

  if (!authProviders.configured) return null;

  const start = (provider: 'google' | 'github') => {
    window.location.href = `/api/auth/oauth?provider=${provider}`;
  };

  const handle = (provider: 'google' | 'github', enabled: boolean, name: string) => {
    if (!enabled) {
      toast(
        `${name} Sign-In is switched off. A Devzard admin can enable it in Admin Panel → Platform Setup.`,
        'info'
      );
      return;
    }
    start(provider);
  };

  const showGoogle = authProviders.google;
  const showGithub = authProviders.github;

  if (!showGoogle && !showGithub) return null;

  return (
    <div className="space-y-2.5">
      {showGoogle && (
        <ProviderButton
          enabled={authProviders.google}
          onClick={() => handle('google', authProviders.google, 'Google')}
          icon={<GoogleIcon />}
          label={googleLabel}
        />
      )}
      {showGithub && (
        <ProviderButton
          enabled={authProviders.github}
          onClick={() => handle('github', authProviders.github, 'GitHub')}
          icon={<GitHubIcon />}
          label={githubLabel}
        />
      )}
    </div>
  );
}
