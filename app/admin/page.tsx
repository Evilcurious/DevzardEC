'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  LayoutDashboard,
  Store as StoreIcon,
  Megaphone,
  Users,
  Plus,
  Trash2,
  ExternalLink,
  Settings,
  BadgeCheck,
  Sparkles,
  Loader2,
  X,
  Eye,
  Heart,
  Bookmark,
  MousePointerClick,
  Pencil,
  Ban,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';
import { ImageUploadInput } from '@/components/ImageUploadInput';
import { AdBanner } from '@/components/AdBanner';
import { ROOT_DOMAIN, STORE_CATEGORIES, formatStoreUrl } from '@/lib/constants';
import { TEMPLATES } from '@/lib/templates';
import { sanitizeSubdomain } from '@/lib/security';
import type { Ad, AdPlacement, SafeUser, Store, TemplateId } from '@/lib/types';

type AdminTab = 'overview' | 'stores' | 'ads' | 'users';

interface AdminStoreRow extends Store {
  ownerUsername: string;
  ownerEmail: string;
  productsCount: number;
  ordersCount: number;
}

interface AdminUserRow extends SafeUser {
  storesCount: number;
}

interface OverviewStats {
  totalUsers: number;
  totalMerchants: number;
  totalStores: number;
  liveStores: number;
  totalProducts: number;
  totalOrders: number;
  totalViews: number;
  totalLikes: number;
  totalBookmarks: number;
  activeAds: number;
  totalAdClicks: number;
  totalAdImpressions: number;
  gmv: number;
}

const EMPTY_AD = {
  title: '',
  description: '',
  imageUrl: '',
  linkUrl: '/account',
  ctaText: 'Learn More',
  badgeText: 'Sponsored',
  placement: 'both' as AdPlacement,
  targetStoreId: '',
  isActive: true,
};

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [stores, setStores] = useState<AdminStoreRow[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [userSearch, setUserSearch] = useState('');

  // Add Store Modal
  const [addStoreOpen, setAddStoreOpen] = useState(false);
  const [newStore, setNewStore] = useState({
    storeName: '',
    subdomain: '',
    category: 'Fashion',
    template: 'bewelz' as TemplateId,
    themeColor: '#7c3aed',
    ownerId: '',
    isFeatured: false,
    isVerified: false,
    showAds: true,
  });
  const [creatingStore, setCreatingStore] = useState(false);

  // Ad Modal
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<Ad | null>(null);
  const [adForm, setAdForm] = useState(EMPTY_AD);
  const [savingAd, setSavingAd] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, stRes, adRes, usRes] = await Promise.all([
        fetch('/api/admin/overview', { cache: 'no-store' }),
        fetch('/api/admin/stores', { cache: 'no-store' }),
        fetch('/api/admin/ads', { cache: 'no-store' }),
        fetch('/api/admin/users', { cache: 'no-store' }),
      ]);
      if (ovRes.ok) setStats((await ovRes.json()).stats);
      if (stRes.ok) setStores((await stRes.json()).stores || []);
      if (adRes.ok) setAds((await adRes.json()).ads || []);
      if (usRes.ok) setUsers((await usRes.json()).users || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      return;
    }
    if (!authLoading && user?.role === 'admin') {
      loadAll();
    }
  }, [authLoading, user, loadAll]);

  const toggleStoreField = async (store: AdminStoreRow, field: keyof Store, value: boolean) => {
    const res = await fetch(`/api/admin/stores/${store.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: value }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || 'Update failed', 'error');
      return;
    }
    setStores((prev) => prev.map((s) => (s.id === store.id ? { ...s, ...data.store } : s)));
    toast(`Updated ${store.storeName}`, 'success');
  };

  const handleDeleteStore = async (store: AdminStoreRow) => {
    if (!confirm(`Remove "${store.storeName}" (${formatStoreUrl(store.subdomain)}) permanently?`)) return;
    const res = await fetch(`/api/admin/stores/${store.id}`, { method: 'DELETE' });
    if (res.ok) {
      setStores((prev) => prev.filter((s) => s.id !== store.id));
      toast(`Removed ${store.storeName}`, 'info');
      loadAll();
    }
  };

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingStore(true);
    try {
      const res = await fetch('/api/admin/stores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newStore,
          subdomain: sanitizeSubdomain(newStore.subdomain || newStore.storeName),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not create store.', 'error');
        return;
      }
      setAddStoreOpen(false);
      setNewStore({
        storeName: '',
        subdomain: '',
        category: 'Fashion',
        template: 'bewelz',
        themeColor: '#7c3aed',
        ownerId: '',
        isFeatured: false,
        isVerified: false,
        showAds: true,
      });
      toast('New website launched by admin!', 'success');
      loadAll();
    } finally {
      setCreatingStore(false);
    }
  };

  const openCreateAd = () => {
    setEditingAd(null);
    setAdForm({ ...EMPTY_AD });
    setAdModalOpen(true);
  };

  const openEditAd = (ad: Ad) => {
    setEditingAd(ad);
    setAdForm({
      title: ad.title,
      description: ad.description,
      imageUrl: ad.imageUrl,
      linkUrl: ad.linkUrl,
      ctaText: ad.ctaText,
      badgeText: ad.badgeText,
      placement: ad.placement,
      targetStoreId: ad.targetStoreId || '',
      isActive: ad.isActive,
    });
    setAdModalOpen(true);
  };

  const handleSaveAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAd(true);
    try {
      const url = editingAd ? `/api/admin/ads/${editingAd.id}` : '/api/admin/ads';
      const method = editingAd ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...adForm,
          targetStoreId: adForm.targetStoreId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not save ad.', 'error');
        return;
      }
      setAdModalOpen(false);
      toast(editingAd ? 'Ad updated!' : 'New ad published!', 'success');
      loadAll();
    } finally {
      setSavingAd(false);
    }
  };

  const handleToggleAd = async (ad: Ad) => {
    const res = await fetch(`/api/admin/ads/${ad.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !ad.isActive }),
    });
    if (res.ok) {
      setAds((prev) => prev.map((a) => (a.id === ad.id ? { ...a, isActive: !ad.isActive } : a)));
      toast(ad.isActive ? 'Ad paused' : 'Ad activated', 'info');
    }
  };

  const handleDeleteAd = async (ad: Ad) => {
    if (!confirm(`Delete ad "${ad.title}"?`)) return;
    const res = await fetch(`/api/admin/ads/${ad.id}`, { method: 'DELETE' });
    if (res.ok) {
      setAds((prev) => prev.filter((a) => a.id !== ad.id));
      toast('Ad deleted', 'info');
    }
  };

  const handleUpdateUser = async (target: AdminUserRow, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/admin/users/${target.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || 'Failed to update user', 'error');
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, ...data.user } : u)));
    toast(`Updated ${target.username}`, 'success');
  };

  const handleDeleteUser = async (target: AdminUserRow) => {
    if (!confirm(`Delete user "${target.username}" and ALL of their stores?`)) return;
    const res = await fetch(`/api/admin/users/${target.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || 'Could not delete user.', 'error');
      return;
    }
    toast('User deleted', 'info');
    loadAll();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <div className="card-surface p-8">
            <ShieldCheck className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="mt-4 text-xl font-extrabold text-slate-900">Devzard Admin Only</h1>
            <p className="mt-2 text-sm text-slate-500">
              This panel is strictly restricted to Devzard platform administrators.
            </p>
            <button onClick={() => router.push('/login')} className="btn-primary mt-6">
              Sign in as Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* Admin Header */}
        <div className="dz-hero-bg flex flex-col gap-4 rounded-2xl border border-zinc-800 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-[11px] font-bold text-rose-300">
              <ShieldCheck className="h-3.5 w-3.5" /> DEVZARD PLATFORM CONTROL
            </span>
            <h1 className="mt-2 text-2xl font-extrabold">Admin Dashboard</h1>
            <p className="text-xs text-slate-300">
              Manage hosted websites, inject platform ads across stores, add/remove sites, and control users.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setAddStoreOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-4 py-2.5 text-xs font-bold text-black transition hover:bg-sky-400"
            >
              <Plus className="h-4 w-4" /> Add Website
            </button>
            <button
              onClick={openCreateAd}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <Megaphone className="h-4 w-4" /> New Ad
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'stores', label: `Websites (${stores.length})`, icon: StoreIcon },
              { id: 'ads', label: `Ads Manager (${ads.length})`, icon: Megaphone },
              { id: 'users', label: `Users (${users.length})`, icon: Users },
            ] as { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                tab === t.id
                  ? 'bg-slate-900 text-white shadow'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
          </div>
        ) : (
          <>
            {/* OVERVIEW */}
            {tab === 'overview' && stats && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Stores', value: stats.totalStores, sub: `${stats.liveStores} live`, icon: StoreIcon },
                  { label: 'Registered Users', value: stats.totalUsers, sub: `${stats.totalMerchants} merchants`, icon: Users },
                  { label: 'Total Views', value: stats.totalViews.toLocaleString(), sub: `${stats.totalProducts} products`, icon: Eye },
                  { label: 'Active Ads', value: stats.activeAds, sub: `${stats.totalAdClicks} clicks · ${stats.totalAdImpressions} views`, icon: Megaphone },
                  { label: 'Store Likes', value: stats.totalLikes.toLocaleString(), sub: 'community engagement', icon: Heart },
                  { label: 'Store Bookmarks', value: stats.totalBookmarks.toLocaleString(), sub: 'saved by users', icon: Bookmark },
                  { label: 'Total Orders', value: stats.totalOrders.toLocaleString(), sub: 'across all shops', icon: MousePointerClick },
                  { label: 'Total GMV', value: `Rs. ${stats.gmv.toLocaleString()}`, sub: 'combined orders', icon: Sparkles },
                ].map((c) => (
                  <div key={c.label} className="card-surface p-5">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-xs font-bold uppercase tracking-wider">{c.label}</span>
                      <c.icon className="h-4 w-4 text-brand-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-slate-900">{c.value}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{c.sub}</p>
                  </div>
                ))}
              </div>
            )}

            {/* STORES / WEBSITES */}
            {tab === 'stores' && (
              <div className="card-surface overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Manage All Hosted Websites</h2>
                    <p className="text-xs text-slate-500">Add new websites, feature/verify shops, toggle ads per site, suspend, or remove.</p>
                  </div>
                  <button onClick={() => setAddStoreOpen(true)} className="btn-primary text-xs">
                    <Plus className="h-4 w-4" /> Add New Website
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 font-bold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Website</th>
                        <th className="px-4 py-3">Owner</th>
                        <th className="px-4 py-3">Stats</th>
                        <th className="px-4 py-3">Controls</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stores.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold text-white"
                                style={{ backgroundColor: s.themeColor }}
                              >
                                {s.storeName.charAt(0).toUpperCase()}
                              </span>
                              <div>
                                <p className="flex items-center gap-1 text-sm font-bold text-slate-900">
                                  {s.storeName}
                                  {s.isVerified && <BadgeCheck className="h-3.5 w-3.5 text-sky-500" />}
                                </p>
                                <p className="font-mono text-[11px] text-slate-500">
                                  {formatStoreUrl(s.subdomain)} · {s.template}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-800">{s.ownerUsername}</p>
                            <p className="text-slate-400">{s.ownerEmail}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            <p>{s.views} views · {s.productsCount} items</p>
                            <p>{s.likesCount} likes · {s.ordersCount} orders</p>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                onClick={() => toggleStoreField(s, 'showAds', !s.showAds)}
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                                  s.showAds
                                    ? 'bg-brand-100 text-brand-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {s.showAds ? 'ADS ON' : 'ADS OFF'}
                              </button>
                              <button
                                onClick={() => toggleStoreField(s, 'isFeatured', !s.isFeatured)}
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                                  s.isFeatured
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {s.isFeatured ? 'FEATURED' : 'Feature'}
                              </button>
                              <button
                                onClick={() => toggleStoreField(s, 'isVerified', !s.isVerified)}
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                                  s.isVerified
                                    ? 'bg-sky-100 text-sky-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {s.isVerified ? 'VERIFIED' : 'Verify'}
                              </button>
                              <button
                                onClick={() => toggleStoreField(s, 'isSuspended', !s.isSuspended)}
                                className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                                  s.isSuspended
                                    ? 'bg-rose-600 text-white'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {s.isSuspended ? (
                                  <>
                                    <Ban className="h-3 w-3" /> SUSPENDED
                                  </>
                                ) : (
                                  'ACTIVE'
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <Link
                                href={`/merchant?storeId=${s.id}`}
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                                title="Edit Store"
                              >
                                <Settings className="h-3.5 w-3.5" />
                              </Link>
                              <Link
                                href={`/store/${s.subdomain}`}
                                target="_blank"
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                                title="Visit Live Store"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                              <button
                                onClick={() => handleDeleteStore(s)}
                                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                                title="Remove Store"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ADS MANAGER */}
            {tab === 'ads' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Devzard Ads Manager</h2>
                    <p className="text-xs text-slate-500">
                      Publish sponsored banners on the Explore dashboard, all merchant websites, or a specific store.
                    </p>
                  </div>
                  <button onClick={openCreateAd} className="btn-primary text-xs">
                    <Plus className="h-4 w-4" /> Create New Ad
                  </button>
                </div>

                {ads.length === 0 ? (
                  <div className="card-surface py-16 text-center text-sm text-slate-500">
                    No ads created yet. Click &quot;Create New Ad&quot; to place banners on websites.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {ads.map((ad) => {
                      const targetStore = ad.targetStoreId
                        ? stores.find((s) => s.id === ad.targetStoreId)?.storeName || 'Specific Store'
                        : 'All Stores';
                      return (
                        <div key={ad.id} className="card-surface space-y-4 p-4 sm:p-5">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  ad.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {ad.isActive ? 'ACTIVE' : 'PAUSED'}
                              </span>
                              <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-brand-700">
                                {ad.placement}
                              </span>
                              <span className="text-xs text-slate-500">
                                Target: <strong className="text-slate-800">{targetStore}</strong>
                              </span>
                              <span className="text-xs text-slate-500">
                                · {ad.impressions} impressions · {ad.clicks} clicks
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button onClick={() => handleToggleAd(ad)} className="btn-secondary py-1.5 text-xs">
                                {ad.isActive ? 'Pause' : 'Activate'}
                              </button>
                              <button onClick={() => openEditAd(ad)} className="btn-secondary py-1.5 text-xs">
                                <Pencil className="h-3.5 w-3.5" /> Edit
                              </button>
                              <button
                                onClick={() => handleDeleteAd(ad)}
                                className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <AdBanner ad={ad} compact />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* USERS */}
            {tab === 'users' && (
              <div className="card-surface overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Manage Users</h2>
                    <p className="text-xs text-slate-500">Promote admins, grant merchant status, or suspend accounts.</p>
                  </div>
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search username or email..."
                    className="input-field max-w-xs py-2"
                  />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 font-bold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">User</th>
                        <th className="px-4 py-3">Provider</th>
                        <th className="px-4 py-3">Stores</th>
                        <th className="px-4 py-3">Permissions</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3">
                            <p className="text-sm font-bold text-slate-900">{u.username}</p>
                            <p className="text-slate-500">{u.email}</p>
                          </td>
                          <td className="px-4 py-3 uppercase text-slate-500">{u.authProvider}</td>
                          <td className="px-4 py-3 font-semibold text-slate-700">{u.storesCount}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                onClick={() => handleUpdateUser(u, { isMerchant: !u.isMerchant })}
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                                  u.isMerchant ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {u.isMerchant ? 'MERCHANT' : 'Make Merchant'}
                              </button>
                              {u.id !== user.id && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleUpdateUser(u, { role: u.role === 'admin' ? 'user' : 'admin' })
                                    }
                                    className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                                      u.role === 'admin' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'
                                    }`}
                                  >
                                    {u.role === 'admin' ? 'ADMIN' : 'Make Admin'}
                                  </button>
                                  <button
                                    onClick={() => handleUpdateUser(u, { isSuspended: !u.isSuspended })}
                                    className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                                      u.isSuspended ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-500'
                                    }`}
                                  >
                                    {u.isSuspended ? 'SUSPENDED' : 'Suspend'}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {u.id !== user.id && (
                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                                title="Delete user"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Add Store Modal */}
      {addStoreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setAddStoreOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Add New Website</h3>
              <button onClick={() => setAddStoreOpen(false)} className="rounded-lg p-1 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateStore} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Store Name *</label>
                <input
                  required
                  value={newStore.storeName}
                  onChange={(e) =>
                    setNewStore({
                      ...newStore,
                      storeName: e.target.value,
                      subdomain: sanitizeSubdomain(e.target.value),
                    })
                  }
                  className="input-field"
                  placeholder="Nova Apparel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Subdomain *</label>
                <div className="flex overflow-hidden rounded-xl border border-slate-200">
                  <input
                    required
                    value={newStore.subdomain}
                    onChange={(e) => setNewStore({ ...newStore, subdomain: sanitizeSubdomain(e.target.value) })}
                    className="w-full px-3 py-2 font-mono text-sm outline-none"
                  />
                  <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-500">
                    .{ROOT_DOMAIN}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Template</label>
                  <select
                    value={newStore.template}
                    onChange={(e) => setNewStore({ ...newStore, template: e.target.value as TemplateId })}
                    className="input-field"
                  >
                    {TEMPLATES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
                  <select
                    value={newStore.category}
                    onChange={(e) => setNewStore({ ...newStore, category: e.target.value })}
                    className="input-field"
                  >
                    {STORE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Assign Owner</label>
                <select
                  value={newStore.ownerId}
                  onChange={(e) => setNewStore({ ...newStore, ownerId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Current Admin ({user.username})</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.username} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={newStore.isFeatured}
                    onChange={(e) => setNewStore({ ...newStore, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={newStore.isVerified}
                    onChange={(e) => setNewStore({ ...newStore, isVerified: e.target.checked })}
                  />
                  Verified
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={newStore.showAds}
                    onChange={(e) => setNewStore({ ...newStore, showAds: e.target.checked })}
                  />
                  Show Platform Ads
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAddStoreOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={creatingStore} className="btn-primary">
                  {creatingStore && <Loader2 className="h-4 w-4 animate-spin" />}
                  Launch Website
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create/Edit Ad Modal */}
      {adModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setAdModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingAd ? 'Edit Platform Ad' : 'Create New Platform Ad'}
              </h3>
              <button onClick={() => setAdModalOpen(false)} className="rounded-lg p-1 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAd} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ad Title *</label>
                <input
                  required
                  value={adForm.title}
                  onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
                  className="input-field"
                  placeholder="Promote your shop on Devzard!"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={adForm.description}
                  onChange={(e) => setAdForm({ ...adForm, description: e.target.value })}
                  className="input-field"
                />
              </div>
              <ImageUploadInput
                label="Background Image (optional)"
                value={adForm.imageUrl}
                onChange={(imageUrl) => setAdForm({ ...adForm, imageUrl })}
                previewClassName="h-20 w-full rounded-xl object-cover"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Button Text</label>
                  <input
                    value={adForm.ctaText}
                    onChange={(e) => setAdForm({ ...adForm, ctaText: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Badge Text</label>
                  <input
                    value={adForm.badgeText}
                    onChange={(e) => setAdForm({ ...adForm, badgeText: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Link URL</label>
                <input
                  value={adForm.linkUrl}
                  onChange={(e) => setAdForm({ ...adForm, linkUrl: e.target.value })}
                  className="input-field"
                  placeholder="https://... or /templates"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Placement</label>
                  <select
                    value={adForm.placement}
                    onChange={(e) => setAdForm({ ...adForm, placement: e.target.value as AdPlacement })}
                    className="input-field"
                  >
                    <option value="both">Explore &amp; Storefronts</option>
                    <option value="explore">Explore Page Only</option>
                    <option value="storefront">Merchant Websites Only</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Target Website</label>
                  <select
                    value={adForm.targetStoreId}
                    onChange={(e) => setAdForm({ ...adForm, targetStoreId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">All Websites</option>
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.storeName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={adForm.isActive}
                  onChange={(e) => setAdForm({ ...adForm, isActive: e.target.checked })}
                />
                Active immediately
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAdModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={savingAd} className="btn-primary">
                  {savingAd && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingAd ? 'Save Ad' : 'Publish Ad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
