'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User as UserIcon,
  Lock,
  Bookmark,
  Heart,
  Store as StoreIcon,
  Sparkles,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Globe,
  Palette,
  Mail,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ImageUploadInput } from '@/components/ImageUploadInput';
import { StoreCard } from '@/components/StoreCard';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';
import { ROOT_DOMAIN, providerLabel } from '@/lib/constants';
import type { StoreWithMeta } from '@/lib/types';

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, refreshAuth, setUser, myStoreId, myStoreSubdomain } = useAuth();
  const { toast } = useToast();

  const scrollToCategory = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };


  // Profile fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Email-change OTP flow
  const [emailChangeState, setEmailChangeState] = useState<
    'idle' | 'requesting' | 'pending' | 'verifying'
  >('idle');
  const [emailChangeTarget, setEmailChangeTarget] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailChangeError, setEmailChangeError] = useState('');
  const [emailOtpBusy, setEmailOtpBusy] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Merchant upgrade
  const [upgradingMerchant, setUpgradingMerchant] = useState(false);

  // Bookmarked / Liked stores
  const [bookmarkedStores, setBookmarkedStores] = useState<StoreWithMeta[]>([]);
  const [likedStores, setLikedStores] = useState<StoreWithMeta[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      setAvatarUrl(user.avatarUrl || '');
      setEmailChangeTarget('');
      setEmailOtp('');
      setEmailChangeError('');
      setEmailChangeState('idle');
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setLoadingSaved(true);
      Promise.all([
        fetch('/api/stores?bookmarked=true', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/stores?liked=true', { cache: 'no-store' }).then((r) => r.json()),
      ])
        .then(([b, l]) => {
          setBookmarkedStores(b.stores || []);
          setLikedStores(l.stores || []);
        })
        .finally(() => setLoadingSaved(false));
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      // Email is managed through the verified OTP flow below — never save it directly.
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, bio, avatarUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not save profile.', 'error');
        return;
      }
      setUser(data.user);
      await refreshAuth();
      toast('Profile updated successfully!', 'success');
    } finally {
      setSavingProfile(false);
    }
  };

  // ── Verified email change (OTP) ──────────────────────────────────────────
  const requestEmailCode = async () => {
    setEmailChangeError('');
    setEmailChangeState('requesting');
    try {
      const res = await fetch('/api/account/email/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newEmail: emailChangeTarget }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailChangeError(data.error || 'Could not send the verification email.');
        setEmailChangeState('idle');
        return;
      }
      setEmailChangeState('pending');
      toast(data.message || 'Verification code sent.', 'info');
    } catch {
      setEmailChangeError('Network error. Please try again.');
      setEmailChangeState('idle');
    }
  };

  const confirmEmailChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailChangeError('');
    setEmailOtpBusy(true);
    try {
      const res = await fetch('/api/account/email/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newEmail: emailChangeTarget, token: emailOtp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailChangeError(data.error || 'That verification code is invalid or has expired.');
        return;
      }
      await refreshAuth();
      setEmail('');
      setEmailChangeTarget('');
      setEmailOtp('');
      setEmailChangeState('idle');
      toast(data.message || 'Your email address has been updated.', 'success');
    } catch {
      setEmailChangeError('Network error. Please try again.');
    } finally {
      setEmailOtpBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== repeatPassword) {
      toast('New passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch('/api/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, repeatPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Password update failed.', 'error');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setRepeatPassword('');
      toast('Password updated successfully!', 'success');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleBecomeMerchant = async () => {
    setUpgradingMerchant(true);
    try {
      const res = await fetch('/api/account/merchant', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not upgrade account.', 'error');
        return;
      }
      setUser(data.user);
      await refreshAuth();
      toast('Congratulations! You are now a Devzard Merchant.', 'success');
      router.push('/merchant');
    } finally {
      setUpgradingMerchant(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-dz-bg text-dz-text">
        <Navbar />
        <div className="flex items-center justify-center py-28">
          <Loader2 className="h-7 w-7 animate-spin text-sky-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dz-bg text-dz-text">
      <Navbar />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
        {/* Account Header Card */}
        <div className="card-surface flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="h-16 w-16 rounded-2xl border-2 border-dz-border-strong object-cover shadow"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-dz-accent text-2xl font-extrabold text-dz-accent-fg shadow">
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-dz-text">{user.username}</h1>
                {user.role === 'admin' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-500">
                    <ShieldCheck className="h-3 w-3" /> ADMIN
                  </span>
                )}
                {user.isMerchant && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500">
                    <StoreIcon className="h-3 w-3" /> MERCHANT
                  </span>
                )}
                <span className="rounded-full border border-dz-border bg-dz-elevated px-2 py-0.5 text-[10px] font-semibold uppercase text-dz-muted">
                  {providerLabel(user.authProvider)}
                </span>
              </div>
              <p className="text-sm text-dz-muted">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.isMerchant || user.role === 'admin' ? (
              <Link href="/merchant" className="btn-primary text-xs">
                <StoreIcon className="h-4 w-4" />
                {myStoreId ? 'Open Store Editor' : 'Create My Store'}
              </Link>
            ) : (
              <button onClick={() => scrollToCategory('merchant')} className="btn-primary text-xs">
                <Sparkles className="h-4 w-4" /> Become a Merchant
              </button>
            )}
            {user.role === 'admin' && (
              <Link href="/admin" className="btn-secondary text-xs">
                <ShieldCheck className="h-4 w-4" /> Admin Panel
              </Link>
            )}
          </div>
        </div>

        {/* Profile Settings — single section + category bar */}
        <div className="flex flex-col gap-8 lg:flex-row-reverse">
          <aside className="lg:sticky lg:top-24 lg:h-fit lg:w-52 lg:shrink-0">
            <nav className="card-surface p-3">
              <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-dz-muted">
                Categories
              </p>
              <div className="flex flex-col gap-0.5">
                {[
                  { id: 'profile', label: 'Profile', icon: UserIcon },
                  { id: 'appearance', label: 'Appearance', icon: Palette },
                  { id: 'security', label: 'Security', icon: Lock },
                  { id: 'merchant', label: 'Merchant', icon: StoreIcon },
                  { id: 'saved', label: 'Saved', icon: Bookmark },
                ].map((c) => (
                  <a
                    key={c.id}
                    href={`#${c.id}`}
                    className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold text-dz-muted transition hover:bg-dz-elevated hover:text-dz-text"
                  >
                    <c.icon className="h-4 w-4" />
                    {c.label}
                  </a>
                ))}
              </div>
            </nav>
          </aside>
          <section className="flex-1 space-y-8">

        {/* Profile Tab */}
        <div id="profile" className="scroll-mt-24">
          <div className="space-y-6">
            <form onSubmit={handleSaveProfile} className="card-surface space-y-5 p-6">
              <div>
                <h2 className="text-lg font-extrabold text-dz-text">Edit Profile</h2>
                <p className="text-xs text-dz-muted">
                  Update your username, email address, bio, and profile picture.
                </p>
              </div>

              <ImageUploadInput
                label="Profile Picture (Upload or paste image URL)"
                value={avatarUrl}
                onChange={setAvatarUrl}
                placeholder="https://... or click Upload"
                previewClassName="h-20 w-20 rounded-full object-cover"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-dz-muted">Username</label>
                  <input
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-dz-muted">Current Email Address</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="email"
                      readOnly
                      value={email}
                      className="input-field font-mono text-sm text-dz-muted"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setEmailChangeTarget('');
                        setEmailOtp('');
                        setEmailChangeError('');
                        setEmailChangeState('idle');
                      }}
                      className="btn-secondary shrink-0 text-xs"
                    >
                      <Mail className="h-3.5 w-3.5" /> Change
                    </button>
                  </div>
                  <p className="mt-1.5 text-[11px] text-dz-muted">
                    Email changes require a verification code sent to the new address.
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-dz-muted">Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell shoppers and other creators about yourself..."
                  className="input-field"
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={savingProfile} className="btn-primary">
                  {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Profile Changes
                </button>
              </div>
            </form>

            {/* Change Email Address (verified with OTP) */}
            {emailChangeState !== 'idle' && (
              <div className="card-surface space-y-4 p-6">
                <div className="flex items-start gap-2">
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                  <div>
                    <h3 className="text-base font-extrabold text-dz-text">Verify Your New Email Address</h3>
                    <p className="text-xs text-dz-muted">
                      We sent a verification code to the address you entered. It expires in 15 minutes.
                    </p>
                  </div>
                </div>

                {emailChangeError && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{emailChangeError}</span>
                  </div>
                )}

                {emailChangeState === 'pending' && (
                  <form onSubmit={confirmEmailChange} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-dz-muted">New Email Address</label>
                        <input
                          type="email"
                          readOnly
                          value={emailChangeTarget}
                          className="input-field font-mono text-sm text-dz-muted"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-dz-muted">
                          Verification Code
                        </label>
                        <input
                          required
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          value={emailOtp}
                          onChange={(e) => setEmailOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                          placeholder="123456"
                          className="input-field text-center font-mono text-lg tracking-[0.4em]"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEmailChangeState('idle');
                          setEmailChangeTarget('');
                          setEmailOtp('');
                          setEmailChangeError('');
                        }}
                        className="btn-secondary text-xs"
                      >
                        Cancel
                      </button>
                      <button type="submit" disabled={emailOtpBusy} className="btn-primary">
                        {emailOtpBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                        Verify &amp; Update Email
                      </button>
                    </div>
                  </form>
                )}

                {emailChangeState === 'requesting' && (
                  <div className="flex items-center gap-2 text-xs font-medium text-dz-muted">
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending verification code...
                  </div>
                )}
              </div>
            )}

            {/* Email change entry card when idle */}
            <div className="card-surface space-y-4 p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                  <div>
                    <h3 className="text-base font-extrabold text-dz-text">Change Email Address</h3>
                    <p className="text-xs text-dz-muted">
                      Update the email address on your account. A verification code is emailed to the new address
                      before the change takes effect.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestEmailCode}
                  disabled={emailChangeState !== 'idle'}
                  className="btn-secondary shrink-0 text-xs"
                >
                  {emailChangeState === 'idle' ? 'Start Change' : <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                </button>
              </div>

              {emailChangeState === 'idle' && (
                <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-dz-muted">New Email Address</label>
                    <input
                      type="email"
                      value={emailChangeTarget}
                      onChange={(e) => setEmailChangeTarget(e.target.value)}
                      placeholder="new@example.com"
                      className="input-field"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={requestEmailCode}
                      disabled={!emailChangeTarget.trim() || emailChangeState !== 'idle'}
                      className="btn-primary whitespace-nowrap text-xs"
                    >
                      <KeyRound className="h-3.5 w-3.5" /> Send Code
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Theme Switcher also visible right inside Profile Settings */}
            <div className="card-surface space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-dz-text">Quick Theme Switcher</h3>
                  <p className="text-xs text-dz-muted">
                    Choose between White, Silver, Black, or pure OLED. Saved automatically to your account.
                  </p>
                </div>
              </div>
              <ThemeSwitcher />
            </div>
          </div>
        </div>

        {/* Dedicated Appearance & Theme Tab */}
        <div id="appearance" className="scroll-mt-24">
          <div className="card-surface space-y-5 p-6">
            <div>
              <h2 className="text-lg font-extrabold text-dz-text">Appearance &amp; Theme</h2>
              <p className="text-xs text-dz-muted">
                Personalize Devzard with White, brushed Silver, deep Black, or pure true #000000 OLED mode. Your
                preference is saved to your account and synced across visits.
              </p>
            </div>
            <ThemeSwitcher />
          </div>
        </div>

        {/* Security Tab */}
        <div id="security" className="scroll-mt-24">
          <form onSubmit={handleChangePassword} className="card-surface space-y-5 p-6">
            <div>
              <h2 className="text-lg font-extrabold text-dz-text">Change Password</h2>
              <p className="text-xs text-dz-muted">
                Keep your account secure with a strong password (minimum 6 characters).
              </p>
            </div>

            {user.authProvider === 'local' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-dz-muted">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field max-w-md"
                  placeholder="Enter your current password"
                />
              </div>
            )}
            {user.authProvider !== 'local' && (
              <div className="rounded-xl border border-dz-border bg-dz-elevated p-3 text-xs text-dz-muted">
                This account signs in through {providerLabel(user.authProvider)}. Password changes are handled by the
                provider — you can set a local password only by logging in with email + password first.
              </div>
            )}

            <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-dz-muted">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                  placeholder="Minimum 6 characters"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-dz-muted">Repeat New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                  className="input-field"
                  placeholder="Re-enter new password"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={savingPassword} className="btn-primary">
                {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Password
              </button>
            </div>
          </form>
        </div>

        {/* Merchant Tab */}
        <div id="merchant" className="scroll-mt-24">
          <div className="card-surface overflow-hidden">
            {user.isMerchant || user.role === 'admin' ? (
              <div className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-extrabold text-dz-text">Your Merchant Account Is Active!</h2>
                    <p className="text-sm text-dz-muted">
                      You have <strong className="text-dz-text">1 free website slot</strong> and{' '}
                      <strong className="text-dz-text">1 free subdomain</strong> (
                      <code className="rounded bg-dz-elevated px-1.5 py-0.5 text-xs text-dz-text">
                        *.{ROOT_DOMAIN}
                      </code>
                      ) with the Dijla Fresh Market template and private Admin Editor.
                    </p>
                    {myStoreSubdomain && (
                      <p className="inline-flex items-center gap-1.5 rounded-lg border border-dz-border bg-dz-elevated px-3 py-1.5 text-xs font-semibold text-sky-500">
                        <Globe className="h-3.5 w-3.5" />
                        Active Store:{' '}
                        <span className="font-mono">
                          {myStoreSubdomain}.{ROOT_DOMAIN}
                        </span>
                      </p>
                    )}
                    <div className="flex flex-wrap gap-3 pt-3">
                      <Link href="/merchant" className="btn-primary">
                        <StoreIcon className="h-4 w-4" />
                        {myStoreId ? 'Open Merchant Dashboard' : 'Launch Your Store Now'}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      {myStoreSubdomain && (
                        <Link href={`/store/${myStoreSubdomain}`} className="btn-secondary">
                          View Live Storefront
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="dz-hero-bg p-6 text-white sm:p-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-3 py-1 text-xs font-extrabold text-black">
                  <Sparkles className="h-3.5 w-3.5" /> FREE MERCHANT UPGRADE
                </span>
                <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">Turn Your Account Into a Merchant</h2>
                <p className="mt-2 max-w-2xl text-sm text-zinc-300">
                  Start selling online for free. One click unlocks everything you need to design, customize, and launch
                  your store on Devzard.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { title: '1 Free Store Slot', desc: 'Launch your full online e-commerce shop at Rs. 0.' },
                    { title: `Free .${ROOT_DOMAIN}`, desc: `Choose a custom link like mystore.${ROOT_DOMAIN}.` },
                    { title: 'Store Templates + Editor', desc: 'Private dashboard to edit theme, name & products.' },
                  ].map((perk) => (
                    <div key={perk.title} className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                      <p className="text-sm font-bold text-white">{perk.title}</p>
                      <p className="mt-1 text-xs text-zinc-300">{perk.desc}</p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleBecomeMerchant}
                  disabled={upgradingMerchant}
                  className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-black shadow-xl transition hover:bg-sky-400 disabled:opacity-60"
                >
                  {upgradingMerchant ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Upgrade to Merchant — It&apos;s Free
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Saved Tab */}
        <div id="saved" className="scroll-mt-24">
          <div className="space-y-8">
            {loadingSaved ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
              </div>
            ) : (
              <>
                <section className="space-y-3">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-dz-text">
                    <Bookmark className="h-5 w-5 text-sky-500" /> Bookmarked Stores ({bookmarkedStores.length})
                  </h2>
                  {bookmarkedStores.length === 0 ? (
                    <div className="card-surface py-10 text-center text-sm text-dz-muted">
                      No bookmarked stores yet.{' '}
                      <Link href="/" className="font-bold text-sky-500 hover:underline">
                        Explore stores
                      </Link>
                    </div>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {bookmarkedStores.map((s) => (
                        <StoreCard key={s.id} store={s} />
                      ))}
                    </div>
                  )}
                </section>

                <section className="space-y-3">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-dz-text">
                    <Heart className="h-5 w-5 text-rose-500" /> Liked Stores ({likedStores.length})
                  </h2>
                  {likedStores.length === 0 ? (
                    <div className="card-surface py-10 text-center text-sm text-dz-muted">No liked stores yet.</div>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {likedStores.map((s) => (
                        <StoreCard key={s.id} store={s} />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
        </section>
      </div>
      </main>
      <Footer />
    </div>
  );
}
