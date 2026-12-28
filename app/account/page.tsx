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
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ImageUploadInput } from '@/components/ImageUploadInput';
import { StoreCard } from '@/components/StoreCard';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';
import { ROOT_DOMAIN } from '@/lib/constants';
import type { StoreWithMeta } from '@/lib/types';

type Tab = 'profile' | 'security' | 'merchant' | 'saved';

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, refreshAuth, setUser, myStoreId, myStoreSubdomain } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState<Tab>('profile');

  // Profile fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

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
    }
  }, [user]);

  useEffect(() => {
    if (tab === 'saved' && user) {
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
  }, [tab, user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, bio, avatarUrl }),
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
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex items-center justify-center py-28">
          <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
        {/* Account Header Card */}
        <div className="card-surface flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="h-16 w-16 rounded-2xl border-2 border-brand-200 object-cover shadow"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-2xl font-extrabold text-white shadow">
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-slate-900">{user.username}</h1>
                {user.role === 'admin' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                    <ShieldCheck className="h-3 w-3" /> ADMIN
                  </span>
                )}
                {user.isMerchant && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <StoreIcon className="h-3 w-3" /> MERCHANT
                  </span>
                )}
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                  {user.authProvider}
                </span>
              </div>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.isMerchant || user.role === 'admin' ? (
              <Link href="/merchant" className="btn-primary text-xs">
                <StoreIcon className="h-4 w-4" />
                {myStoreId ? 'Open Store Editor' : 'Create My Store'}
              </Link>
            ) : (
              <button onClick={() => setTab('merchant')} className="btn-primary text-xs">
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

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {(
            [
              { id: 'profile', label: 'Profile Settings', icon: UserIcon },
              { id: 'security', label: 'Password & Security', icon: Lock },
              { id: 'merchant', label: 'Merchant Status', icon: StoreIcon },
              { id: 'saved', label: 'Bookmarks & Likes', icon: Bookmark },
            ] as { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="card-surface space-y-5 p-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Edit Profile</h2>
              <p className="text-xs text-slate-500">Update your username, email address, bio, and profile picture.</p>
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
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Username</label>
                <input
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Bio</label>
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
        )}

        {tab === 'security' && (
          <form onSubmit={handleChangePassword} className="card-surface space-y-5 p-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Change Password</h2>
              <p className="text-xs text-slate-500">
                Keep your account secure with a strong password (minimum 6 characters).
              </p>
            </div>

            {user.authProvider === 'local' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Current Password</label>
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

            <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">New Password</label>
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
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Repeat New Password</label>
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
        )}

        {tab === 'merchant' && (
          <div className="card-surface overflow-hidden">
            {user.isMerchant || user.role === 'admin' ? (
              <div className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-extrabold text-slate-900">Your Merchant Account Is Active!</h2>
                    <p className="text-sm text-slate-600">
                      You have <strong>1 free website slot</strong> and <strong>1 free subdomain</strong> (
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">*.{ROOT_DOMAIN}</code>) with the
                      Bewelz E-commerce template and private Admin Editor.
                    </p>
                    {myStoreSubdomain && (
                      <p className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
                        <Globe className="h-3.5 w-3.5" />
                        Active Store: <span className="font-mono">{myStoreSubdomain}.{ROOT_DOMAIN}</span>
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
              <div className="bg-gradient-to-br from-slate-950 via-brand-950 to-indigo-950 p-6 text-white sm:p-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950">
                  <Sparkles className="h-3.5 w-3.5" /> FREE MERCHANT UPGRADE
                </span>
                <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">Turn Your Account Into a Merchant</h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-300">
                  Start selling online for free. One click unlocks everything you need to design, customize, and launch
                  your store on Devzard.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { title: '1 Free Store Slot', desc: 'Launch your full online e-commerce shop at Rs. 0.' },
                    { title: `Free .${ROOT_DOMAIN}`, desc: `Choose a custom link like mystore.${ROOT_DOMAIN}.` },
                    { title: 'Bewelz Template + Editor', desc: 'Private dashboard to edit theme, name & products.' },
                  ].map((perk) => (
                    <div key={perk.title} className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                      <p className="text-sm font-bold text-white">{perk.title}</p>
                      <p className="mt-1 text-xs text-slate-300">{perk.desc}</p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleBecomeMerchant}
                  disabled={upgradingMerchant}
                  className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl transition hover:bg-amber-300 disabled:opacity-60"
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
        )}

        {tab === 'saved' && (
          <div className="space-y-8">
            {loadingSaved ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
              </div>
            ) : (
              <>
                <section className="space-y-3">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    <Bookmark className="h-5 w-5 text-amber-500" /> Bookmarked Stores ({bookmarkedStores.length})
                  </h2>
                  {bookmarkedStores.length === 0 ? (
                    <div className="card-surface py-10 text-center text-sm text-slate-500">
                      No bookmarked stores yet.{' '}
                      <Link href="/" className="font-bold text-brand-600 hover:underline">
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
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    <Heart className="h-5 w-5 text-rose-500" /> Liked Stores ({likedStores.length})
                  </h2>
                  {likedStores.length === 0 ? (
                    <div className="card-surface py-10 text-center text-sm text-slate-500">
                      No liked stores yet.
                    </div>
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
        )}
      </main>
      <Footer />
    </div>
  );
}
