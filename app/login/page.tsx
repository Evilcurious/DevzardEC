'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, Loader2, AlertCircle, KeyRound, ShieldCheck } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SupabaseAuthButtons } from '@/components/AuthProviders';
import { DevzardLogo } from '@/components/DevzardLogo';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';

const ERROR_MESSAGES: Record<string, string> = {
  supabase_not_configured:
    'Supabase Auth is not configured yet. A Devzard admin can connect it in Admin Panel → Platform Setup.',
  google_disabled: 'Google Sign-In is switched off by the platform administrator.',
  github_disabled: 'GitHub Sign-In is switched off by the platform administrator.',
  oauth_failed: 'The sign-in could not be completed. Please try again.',
  oauth_no_code: 'The sign-in response was incomplete. Please try again.',
  oauth_no_email: 'Your provider account did not share an email address.',
  invalid_provider: 'Unsupported sign-in provider.',
  account_suspended: 'This account has been suspended by an administrator.',
};

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshAuth, user, authProviders } = useAuth();
  const { toast } = useToast();

  const [mode, setMode] = useState<'password' | 'otp'>(authProviders.emailOtp ? 'otp' : 'password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const errParam = searchParams.get('error');
    if (!errParam) return;
    setError(ERROR_MESSAGES[errParam] || 'Sign-In could not be completed. Please try again.');
  }, [searchParams]);

  useEffect(() => {
    if (user) router.replace('/account');
  }, [user, router]);

  const redirectFor = (role: string, isMerchant: boolean) => {
    if (role === 'admin') router.push('/admin');
    else if (isMerchant) router.push('/merchant');
    else router.push('/account');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid email or password.');
        return;
      }
      await refreshAuth();
      toast(`Welcome back, ${data.user.username}!`, 'success');
      redirectFor(data.user.role, data.user.isMerchant);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, shouldCreateUser: false }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send the verification code.');
        return;
      }
      setOtpSent(true);
      setNotice(data.message || 'Verification code sent.');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token: otp, type: 'email' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'That verification code is invalid or has expired.');
        return;
      }
      await refreshAuth();
      toast(`Welcome back, ${data.user.username}!`, 'success');
      redirectFor(data.user.role, data.user.isMerchant);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const showPasswordTab = authProviders.emailPassword;
  const showOtpTab = authProviders.emailOtp;

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-8 sm:py-10">
      <div className="card-surface p-6 sm:p-7">
        <div className="mb-5 text-center">
          <div className="mb-2.5 flex justify-center">
            <DevzardLogo variant="full" size="md" />
          </div>
          <h1 className="text-2xl font-extrabold text-dz-text">Welcome back</h1>
          <p className="mt-1 text-sm text-dz-muted">Log in to your Devzard account</p>
        </div>

        <SupabaseAuthButtons googleLabel="Sign in with Google" githubLabel="Sign in with GitHub" />

        {(showPasswordTab || showOtpTab) && (
          <div className="my-5 flex items-center gap-3 text-xs font-medium text-dz-dim">
            <div className="h-px flex-1 bg-dz-border" />
            OR EMAIL
            <div className="h-px flex-1 bg-dz-border" />
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {showPasswordTab && showOtpTab && (
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-dz-border bg-dz-elevated p-1">
            <button
              type="button"
              onClick={() => setMode('password')}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                mode === 'password' ? 'bg-dz-accent text-dz-accent-fg shadow-sm' : 'text-dz-muted hover:text-dz-text'
              }`}
            >
              Password
            </button>
            <button
              type="button"
              onClick={() => setMode('otp')}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                mode === 'otp' ? 'bg-dz-accent text-dz-accent-fg shadow-sm' : 'text-dz-muted hover:text-dz-text'
              }`}
            >
              Email Code
            </button>
          </div>
        )}

        {(showPasswordTab || showOtpTab) && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-dz-muted">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dz-dim" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {mode === 'password' && showPasswordTab && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-dz-muted">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dz-dim" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handlePasswordSubmit}
                  disabled={submitting}
                  className="btn-primary w-full py-3"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Log In
                </button>
              </>
            )}

            {mode === 'otp' && showOtpTab && (
              <>
                {!otpSent ? (
                  <button
                    type="button"
                    onClick={() => void handleSendOtp()}
                    disabled={submitting}
                    className="btn-primary w-full py-3"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                    Email Me a Sign-In Code
                  </button>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-dz-muted">
                        6-Digit Verification Code
                      </label>
                      <input
                        required
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                        placeholder="123456"
                        className="input-field text-center font-mono text-lg tracking-[0.4em]"
                      />
                    </div>
                    <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      Verify &amp; Log In
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSendOtp()}
                      disabled={submitting}
                      className="w-full text-center text-xs font-bold text-sky-500 hover:underline"
                    >
                      Resend code
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        )}

        {!authProviders.configured && (
          <div className="mt-5 rounded-xl border border-dz-border bg-dz-elevated p-3 text-[11px] text-dz-muted">
            <p className="font-bold text-dz-text">Demo Accounts (local starter seed):</p>
            <p className="mt-1 font-mono">Merchant: demo@devzard.online / Demo@12345</p>
            <p className="font-mono">Admin: admin@devzard.online / Admin@12345</p>
          </div>
        )}

        <p className="mt-5 text-center text-xs text-dz-muted">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-bold text-sky-500 hover:underline">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-dz-bg text-dz-text">
      <Navbar />
      <Suspense fallback={<div className="py-20 text-center text-sm text-dz-muted">Loading...</div>}>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
