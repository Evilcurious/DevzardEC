'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Store as StoreIcon,
  Bookmark,
  Heart,
  SlidersHorizontal,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { StoreCard } from '@/components/StoreCard';
import { AdBanner } from '@/components/AdBanner';
import { useAuth } from '@/components/AuthProvider';
import { ROOT_DOMAIN, STORE_CATEGORIES } from '@/lib/constants';
import type { Ad, StoreWithMeta } from '@/lib/types';

export default function ExplorePage() {
  const { user, myStoreId } = useAuth();
  const [stores, setStores] = useState<StoreWithMeta[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('trending');
  const [filterMode, setFilterMode] = useState<'all' | 'featured' | 'bookmarked' | 'liked'>('all');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 250);
    return () => clearTimeout(t);
  }, [q]);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedQ) params.set('q', debouncedQ);
      if (category && category !== 'All') params.set('category', category);
      if (sort) params.set('sort', sort);
      if (filterMode === 'featured') params.set('featured', 'true');
      if (filterMode === 'bookmarked') params.set('bookmarked', 'true');
      if (filterMode === 'liked') params.set('liked', 'true');

      const res = await fetch(`/api/stores?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) setStores(data.stores || []);
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, category, sort, filterMode]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  useEffect(() => {
    fetch('/api/ads?placement=explore', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setAds(d.ads || []))
      .catch(() => {});
  }, []);

  const handleCardMutate = (updated: Partial<StoreWithMeta> & { id: string }) => {
    setStores((prev) => prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s)));
  };

  return (
    <div className="min-h-screen bg-dz-bg text-dz-text">
      <Navbar />

      {/* Hero / Landing — search bar starts the page */}
      <section className="dz-hero-bg relative overflow-hidden border-b border-zinc-800 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="mx-auto max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-sky-300">
              Explore Stores
            </p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-dz-dim" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search shops, subdomains, or categories..."
                className="w-full rounded-2xl border border-white/15 bg-white/10 py-3.5 pl-11 pr-4 text-base text-white placeholder:text-zinc-400 backdrop-blur-md outline-none transition focus:border-sky-400/60 focus:bg-white/15"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
        {/* Explore Filters */}
        <section className="card-surface space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-dz-border-strong bg-dz-elevated px-3 py-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-dz-muted" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-dz-text outline-none"
                >
                  <option value="trending">Trending</option>
                  <option value="likes">Most Liked</option>
                  <option value="bookmarks">Most Bookmarked</option>
                  <option value="views">Most Viewed</option>
                  <option value="newest">Newest</option>
                </select>
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-dz-border bg-dz-elevated p-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'featured', label: 'Featured' },
                    ...(user
                      ? [
                          { id: 'bookmarked', label: 'Saved', icon: Bookmark },
                          { id: 'liked', label: 'Liked', icon: Heart },
                        ]
                      : []),
                  ] as {
                    id: 'all' | 'featured' | 'bookmarked' | 'liked';
                    label: string;
                    icon?: React.ComponentType<{ className?: string }>;
                  }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilterMode(tab.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      filterMode === tab.id
                        ? 'bg-dz-accent text-dz-accent-fg shadow-sm'
                        : 'text-dz-muted hover:text-dz-text'
                    }`}
                  >
                    {tab.icon && <tab.icon className="h-3 w-3" />}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {STORE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? 'border-dz-accent bg-dz-accent text-dz-accent-fg shadow-sm'
                    : 'border-dz-border bg-dz-elevated text-dz-muted hover:text-dz-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Devzard Platform Ad Banner */}
        {ads.length > 0 && filterMode === 'all' && !debouncedQ && <AdBanner ad={ads[0]} />}

        {/* Store Directory */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold tracking-tight text-dz-text">
              {filterMode === 'featured'
                ? 'Featured Stores'
                : filterMode === 'bookmarked'
                  ? 'Your Bookmarked Stores'
                  : filterMode === 'liked'
                    ? 'Stores You Liked'
                    : category === 'All'
                      ? 'Explore Hosted Stores'
                      : `${category} Stores`}
            </h2>
            <span className="text-xs font-semibold text-dz-dim">{stores.length} stores</span>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 animate-pulse rounded-2xl border border-dz-border bg-dz-surface" />
              ))}
            </div>
          ) : stores.length === 0 ? (
            <div className="card-surface py-16 text-center">
              <StoreIcon className="mx-auto h-10 w-10 text-dz-dim" />
              <h3 className="mt-3 text-base font-bold text-dz-text">No stores match your filter</h3>
              <p className="mt-1 text-sm text-dz-muted">
                Try another search term, switch category, or launch your own store today.
              </p>
              <button
                onClick={() => {
                  setQ('');
                  setCategory('All');
                  setFilterMode('all');
                }}
                className="btn-secondary mt-4"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((store) => (
                <StoreCard key={store.id} store={store} onMutate={handleCardMutate} />
              ))}
            </div>
          )}
        </section>

        {/* Secondary Ad Banner */}
        {ads.length > 1 && <AdBanner ad={ads[1]} compact />}
      </main>

      <Footer />
    </div>
  );
}
