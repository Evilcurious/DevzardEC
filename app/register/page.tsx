'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Loader2, AlertCircle, KeyRound, ShieldCheck } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SupabaseAuthButtons } from '@/components/AuthProviders';
import { DevzardLogo } from '@/components/DevzardLogo';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshAuth, user, authProviders, platformConfig } = useAuth();
  const { toast } = useToast();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [verifyMode, setVerifyMode] = useState(false);
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (user) router.replace('/account');
  }, [user, router]);

  const otpEnabled = authProviders.emailOtp;
  const passwordRequired = !otpEnabled;
  const signupAllowed =
    platformConfig?.registrationEnabled !== false && (authProviders.configured ? authProviders.signup : true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (password !== repeatPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (passwordRequired && !password) {
      setError('Please choose a password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, repeatPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create account.');
        return;
      }
      if (data.status === 'verification_required') {
        setVerifyMode(true);
        setNotice(data.message || 'Check your inbox for the verification code.');
        // /signup only sends a confirmation *link*, not a code. Send an OTP code
        // now (shouldCreateUser:false -> Supabase type "email") so the user can
        // verify immediately without hunting for a resend button.
        fetch('/api/auth/otp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, shouldCreateUser: false }),
        }).catch(() => {});
        return;
      }
      await refreshAuth();
      toast('Account created! Welcome to Devzard.', 'success');
      router.push('/account');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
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
        setError(data.error || 'Could not resend the code.');
        return;
      }
      setNotice(data.message || 'A new verification code is on its way.');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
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
      toast('Email verified — welcome to Devzard!', 'success');
      router.push('/account');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dz-bg text-dz-text">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-8 sm:py-10">
        <div className="card-surface p-6 sm:p-7">
          <div className="mb-5 text-center">
            <div className="mb-2.5 flex justify-center">
              <DevzardLogo variant="full" size="md" />
            </div>
            <h1 className="text-2xl font-extrabold text-dz-text">Create your Devzard account</h1>
            <p className="mt-1 text-sm text-dz-muted">Bookmark stores or launch your own free shop</p>
          </div>

          {!verifyMode && (
            <>
              <SupabaseAuthButtons googleLabel="Sign up with Google" githubLabel="Sign up with GitHub" />

              <div className="my-5 flex items-center gap-3 text-xs font-medium text-dz-dim">
                <div className="h-px flex-1 bg-dz-border" />
                OR SIGN UP WITH EMAIL
                <div className="h-px flex-1 bg-dz-border" />
              </div>

              {error && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-dz-muted">
                    Username <span className="font-normal text-dz-dim">(optional)</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dz-dim" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="your_username"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-dz-muted">Email Address *</label>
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
                  {otpEnabled && (
                    <p className="mt-1.5 text-[11px] text-dz-muted">
                      We&apos;ll email you a verification code to confirm this address.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-dz-muted">
                    Password{' '}
                    {passwordRequired ? '*' : <span className="font-normal text-dz-dim">(optional)</span>}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dz-dim" />
                    <input
                      type="password"
                      required={passwordRequired}
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                {(password || !passwordRequired) && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-dz-muted">
                      Repeat Password {passwordRequired ? '*' : ''}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dz-dim" />
                      <input
                        type="password"
                        required={passwordRequired}
                        minLength={6}
                        value={repeatPassword}
                        onChange={(e) => setRepeatPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                )}

                <button type="submit" disabled={submitting || !signupAllowed} className="btn-primary w-full py-3">
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {otpEnabled ? 'Sign Up & Send Verification Code' : 'Create Free Account'}
                </button>
              </form>
            </>
          )}

          {verifyMode && (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-500">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{notice || `We sent a verification code to ${email}.`}</span>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-dz-muted">
                    Verification Code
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
                  <p className="mt-1.5 text-[11px] text-dz-muted">
                    Sent to <span className="font-semibold text-dz-text">{email}</span>
                  </p>
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  Verify Email &amp; Create Account
                </button>
                <button
                  type="button"
                  onClick={() => void handleResend()}
                  disabled={submitting}
                  className="w-full text-center text-xs font-bold text-sky-500 hover:underline"
                >
                  Resend code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVerifyMode(false);
                    setOtp('');
                    setError('');
                  }}
                  className="w-full text-center text-xs font-semibold text-dz-muted hover:text-dz-text"
                >
                  Use a different email address
                </button>
              </form>
            </div>
          )}

          <p className="mt-5 text-center text-xs text-dz-muted">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-sky-500 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
