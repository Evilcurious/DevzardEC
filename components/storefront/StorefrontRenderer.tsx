'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Search,
  Heart,
  Bookmark,
  Share2,
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  BadgeCheck,
  Sparkles,
  ArrowRight,
  Mail,
  Phone,
  ShoppingCart,
} from 'lucide-react';
import type { Ad, Product, Store, TemplateRecord } from '@/lib/types';
import { formatPrice, formatStoreUrl } from '@/lib/constants';
import { renderCustomTemplateHtml } from '@/lib/templates';
import { SafeImage } from '@/components/SafeImage';
import { AdBanner } from '@/components/AdBanner';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';

interface StorefrontRendererProps {
  store: Store;
  products: Product[];
  ads?: Ad[];
  templateRecord?: TemplateRecord | null;
  previewMode?: boolean;
  initialLiked?: boolean;
  initialBookmarked?: boolean;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export function StorefrontRenderer({
  store,
  products,
  ads = [],
  templateRecord = null,
  previewMode = false,
  initialLiked = false,
  initialBookmarked = false,
}: StorefrontRendererProps) {
  // Custom uploaded HTML template — rendered safely inside a sandboxed iframe!
  const customHtmlDoc = useMemo(() => {
    if (templateRecord?.kind === 'custom_html' && templateRecord.htmlContent) {
      return renderCustomTemplateHtml(templateRecord.htmlContent, store, products, ads);
    }
    return null;
  }, [templateRecord, store, products, ads]);

  const effectiveLayout = templateRecord?.baseTemplate || store.template;
  const { user, refreshAuth } = useAuth();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [liked, setLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(store.likesCount || 0);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [orderPlaced, setOrderPlaced] = useState<{ orderNumber: string; totalAmount: number } | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');

  const isDark = store.themeMode === 'dark';
  const primary = store.themeColor || '#7c3aed';
  const accent = store.accentColor || '#f59e0b';
  const fontClass =
    store.fontStyle === 'serif' ? 'font-editorial' : store.fontStyle === 'mono' ? 'font-tech' : 'font-sans';

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const searchOk =
        !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [products, search, selectedCategory]);

  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const cartTotal = cart.reduce((acc, i) => acc + i.product.price * i.quantity, 0);

  const addToCart = (product: Product) => {
    if (previewMode) {
      toast(`Preview: Added "${product.name}" to cart`, 'info');
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(99, next[idx].quantity + 1) };
        return next;
      }
      return [...prev, { product, quantity: 1 }];
    });
    toast(`Added ${product.name} to cart`, 'success');
    setCartOpen(true);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleLike = async () => {
    if (previewMode) return;
    if (!user) {
      toast('Log in to like this store.', 'info');
      return;
    }
    const res = await fetch(`/api/stores/${store.id}/like`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      setLiked(data.liked);
      setLikesCount(data.likesCount);
      refreshAuth();
    }
  };

  const handleBookmark = async () => {
    if (previewMode) return;
    if (!user) {
      toast('Log in to bookmark this store.', 'info');
      return;
    }
    const res = await fetch(`/api/stores/${store.id}/bookmark`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      setBookmarked(data.bookmarked);
      toast(data.bookmarked ? 'Store bookmarked!' : 'Removed from bookmarks', 'success');
      refreshAuth();
    }
  };

  const handleShare = () => {
    if (previewMode) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      toast('Store link copied to clipboard!', 'success');
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmittingOrder(true);
    try {
      const res = await fetch(`/api/stores/${store.id}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          notes,
          items: cart.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not place order', 'error');
        return;
      }
      setOrderPlaced({ orderNumber: data.order.orderNumber, totalAmount: data.order.totalAmount });
      setCart([]);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setShippingAddress('');
      setNotes('');
      toast(`Order ${data.order.orderNumber} placed!`, 'success');
    } catch {
      toast('Order failed. Please try again.', 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const surface = isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80';
  const navBg = isDark ? 'bg-slate-950/90 border-slate-800' : 'bg-white/90 border-slate-200/80';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';

  if (customHtmlDoc) {
    return (
      <div className="w-full overflow-hidden rounded-xl bg-white">
        <iframe
          title={`${store.storeName} Storefront`}
          srcDoc={customHtmlDoc}
          sandbox="allow-scripts allow-popups"
          className={`w-full border-0 ${previewMode ? 'h-[680px]' : 'min-h-screen h-[100vh]'}`}
        />
      </div>
    );
  }

  return (
    <div className={`dz-storefront-scope ${surface} ${fontClass} ${previewMode ? 'min-h-[600px] rounded-xl overflow-hidden' : 'min-h-screen'}`}>
      {/* Announcement Bar */}
      {store.showAnnouncement && store.announcement && (
        <div
          className="px-4 py-2 text-center text-xs font-semibold tracking-wide text-white"
          style={{ backgroundColor: primary }}
        >
          {store.announcement}
        </div>
      )}

      {/* Store Navbar */}
      <header className={`${previewMode ? 'relative' : 'sticky top-0'} z-30 border-b backdrop-blur-lg ${navBg}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {store.logoUrl ? (
              <img
                src={store.logoUrl}
                alt={store.storeName}
                className="h-9 w-9 shrink-0 rounded-xl border border-black/10 object-cover"
              />
            ) : (
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow"
                style={{ backgroundColor: primary }}
              >
                {store.storeName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1">
                <span className="truncate text-base font-extrabold">{store.storeName}</span>
                {store.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-sky-500" />}
              </div>
              <p className={`truncate font-mono text-[10px] ${mutedText}`}>{formatStoreUrl(store.subdomain)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!previewMode && (
              <>
                <button
                  onClick={handleLike}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                    liked
                      ? 'border-rose-300 bg-rose-50 text-rose-600'
                      : isDark
                        ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
                  <span className="hidden sm:inline">{likesCount}</span>
                </button>
                <button
                  onClick={handleBookmark}
                  className={`rounded-xl border p-2 transition ${
                    bookmarked
                      ? 'border-amber-300 bg-amber-50 text-amber-600'
                      : isDark
                        ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  title="Bookmark Store"
                >
                  <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={handleShare}
                  className={`rounded-xl border p-2 transition ${
                    isDark
                      ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  title="Share Store"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            <button
              onClick={() => !previewMode && setCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow transition hover:opacity-90"
              style={{ backgroundColor: primary }}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="ml-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/25 px-1 text-[11px]">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section — adapts to template */}
      {effectiveLayout === 'minimal' ? (
        <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div className="space-y-5">
            <span
              className="inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white"
              style={{ backgroundColor: accent }}
            >
              {store.category} Collection
            </span>
            <h1 className="text-3xl font-bold leading-tight sm:text-5xl">
              {store.heroTitle || store.storeName}
            </h1>
            <p className={`max-w-lg text-base ${mutedText}`}>
              {store.heroSubtitle || store.tagline}
            </p>
            <a
              href="#products"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow transition hover:opacity-90"
              style={{ backgroundColor: primary }}
            >
              {store.heroCtaText || 'Explore Collection'}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <div className="overflow-hidden rounded-3xl border border-black/10 shadow-xl">
            <SafeImage
              src={store.heroImage}
              alt={store.storeName}
              fallbackLabel={store.storeName}
              fallbackColor={primary}
              className="h-72 w-full object-cover sm:h-96"
            />
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden">
          <div className="relative h-[340px] sm:h-[420px]">
            <SafeImage
              src={store.heroImage}
              alt={store.storeName}
              fallbackLabel={store.storeName}
              fallbackColor={primary}
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  effectiveLayout === 'techgrid'
                    ? `linear-gradient(120deg, rgba(2,6,23,0.92) 0%, rgba(2,6,23,0.65) 55%, ${primary}55 100%)`
                    : `linear-gradient(100deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.55) 60%, ${primary}44 100%)`,
              }}
            />
            <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6">
              <div className="max-w-2xl space-y-4">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-950 shadow"
                  style={{ backgroundColor: accent }}
                >
                  <Sparkles className="h-3 w-3" />
                  {effectiveLayout === 'techgrid' ? 'TECH DROP' : 'BEWELZ EDITION'} · {store.category}
                </span>
                <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                  {store.heroTitle || store.storeName}
                </h1>
                <p className="max-w-xl text-sm text-slate-200 sm:text-base">
                  {store.heroSubtitle || store.tagline}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#products"
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-90"
                    style={{ backgroundColor: primary }}
                  >
                    {store.heroCtaText || 'Shop Now'}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <span className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs font-medium text-white backdrop-blur">
                    {products.length} Products Available
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main id="products" className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
        {/* Devzard Admin Ads (when active & enabled for this store) */}
        {store.showAds && ads.length > 0 && (
          <div className="space-y-3">
            {ads.slice(0, 1).map((ad) => (
              <AdBanner key={ad.id} ad={ad} compact />
            ))}
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Our Products</h2>
            <p className={`text-sm ${mutedText}`}>{store.tagline || store.description}</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${mutedText}`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className={`w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none transition ${
                isDark
                  ? 'border-slate-700 bg-slate-900 text-slate-100 placeholder-slate-500 focus:border-sky-500'
                  : 'border-slate-200 bg-white text-slate-900 placeholder-slate-400 focus:border-sky-500'
              }`}
            />
          </div>
        </div>

        {/* Category Pills */}
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'text-white shadow-sm'
                      : isDark
                        ? 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                  style={active ? { backgroundColor: primary } : undefined}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className={`rounded-2xl border border-dashed py-16 text-center ${cardBg}`}>
            <ShoppingCart className={`mx-auto h-10 w-10 ${mutedText}`} />
            <p className="mt-3 font-semibold">No products found</p>
            <p className={`mt-1 text-sm ${mutedText}`}>
              {products.length === 0
                ? 'Add products from your Merchant Admin Editor to start selling!'
                : 'Try clearing your search or selecting another category.'}
            </p>
          </div>
        ) : (
          <div
            className={`grid gap-5 ${
              previewMode ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {filteredProducts.map((product) => {
              const discountPct =
                product.oldPrice > product.price && product.oldPrice > 0
                  ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
                  : 0;
              return (
                <div
                  key={product.id}
                  className={`group flex flex-col overflow-hidden rounded-2xl border shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${cardBg}`}
                >
                  <button
                    type="button"
                    onClick={() => !previewMode && setQuickViewProduct(product)}
                    className="relative block aspect-square overflow-hidden bg-slate-100 text-left"
                  >
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      fallbackLabel={product.name}
                      fallbackColor={primary}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                      {product.badge && (
                        <span
                          className="rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950 shadow"
                          style={{ backgroundColor: accent }}
                        >
                          {product.badge}
                        </span>
                      )}
                      {discountPct > 0 && !product.badge?.includes('%') && (
                        <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                          -{discountPct}%
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="flex flex-1 flex-col p-4">
                    <span className={`text-[11px] font-semibold uppercase tracking-wide ${mutedText}`}>
                      {product.category}
                    </span>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug">{product.name}</h3>
                    <p className={`mt-1 line-clamp-2 flex-1 text-xs ${mutedText}`}>{product.description}</p>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-base font-extrabold" style={{ color: isDark ? accent : primary }}>
                        {formatPrice(product.price, store.currency)}
                      </span>
                      {product.oldPrice > product.price && (
                        <span className={`text-xs line-through ${mutedText}`}>
                          {formatPrice(product.oldPrice, store.currency)}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-medium ${
                          product.stock > 0 ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                      <button
                        type="button"
                        disabled={product.stock <= 0 && !previewMode}
                        onClick={() => addToCart(product)}
                        className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:opacity-40"
                        style={{ backgroundColor: primary }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Store About */}
        <section className={`grid gap-6 rounded-2xl border p-6 md:grid-cols-3 ${cardBg}`}>
          <div className="md:col-span-2">
            <h3 className="text-lg font-bold">About {store.storeName}</h3>
            <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>{store.description || store.tagline}</p>
          </div>
          <div className="space-y-2 text-sm">
            <h4 className="font-bold">Contact Store</h4>
            {store.contactEmail && (
              <p className={`flex items-center gap-2 text-xs ${mutedText}`}>
                <Mail className="h-3.5 w-3.5" /> {store.contactEmail}
              </p>
            )}
            {store.contactPhone && (
              <p className={`flex items-center gap-2 text-xs ${mutedText}`}>
                <Phone className="h-3.5 w-3.5" /> {store.contactPhone}
              </p>
            )}
            {!store.contactEmail && !store.contactPhone && (
              <p className={`text-xs ${mutedText}`}>Hosted on Devzard · {formatStoreUrl(store.subdomain)}</p>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className={`mt-8 border-t py-6 text-center text-xs ${isDark ? 'border-slate-800' : 'border-slate-200'} ${mutedText}`}>
        <p>
          © {new Date().getFullYear()} <strong className={isDark ? 'text-white' : 'text-slate-800'}>{store.storeName}</strong>
          {' · '}
          Powered by{' '}
          <Link href="/" className="font-bold underline hover:opacity-80" style={{ color: primary }}>
            Devzard
          </Link>
          {' — Launch your own free store!'}
        </p>
      </footer>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className={`relative grid w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl sm:grid-cols-2 ${cardBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1.5 text-slate-700 shadow hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-square bg-slate-100">
              <SafeImage
                src={quickViewProduct.imageUrl}
                alt={quickViewProduct.name}
                fallbackLabel={quickViewProduct.name}
                fallbackColor={primary}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between p-6">
              <div>
                <span className={`text-xs font-bold uppercase tracking-wider ${mutedText}`}>
                  {quickViewProduct.category}
                </span>
                <h3 className="mt-1 text-xl font-extrabold">{quickViewProduct.name}</h3>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold" style={{ color: isDark ? accent : primary }}>
                    {formatPrice(quickViewProduct.price, store.currency)}
                  </span>
                  {quickViewProduct.oldPrice > quickViewProduct.price && (
                    <span className={`text-sm line-through ${mutedText}`}>
                      {formatPrice(quickViewProduct.oldPrice, store.currency)}
                    </span>
                  )}
                </div>
                <p className={`mt-4 text-sm leading-relaxed ${mutedText}`}>{quickViewProduct.description}</p>
              </div>
              <button
                onClick={() => {
                  addToCart(quickViewProduct);
                  setQuickViewProduct(null);
                }}
                disabled={quickViewProduct.stock <= 0}
                className="mt-6 w-full rounded-xl py-3 text-sm font-bold text-white shadow transition hover:opacity-90 disabled:opacity-40"
                style={{ backgroundColor: primary }}
              >
                {quickViewProduct.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" onClick={() => setCartOpen(false)}>
          <div
            className={`flex h-full w-full max-w-md flex-col border-l shadow-2xl ${cardBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between border-b px-5 py-4 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <h3 className="flex items-center gap-2 text-base font-bold">
                <ShoppingBag className="h-5 w-5" style={{ color: primary }} />
                Your Cart ({cartCount})
              </h3>
              <button onClick={() => setCartOpen(false)} className="rounded-lg p-1 hover:bg-slate-100 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className={`mx-auto h-10 w-10 ${mutedText}`} />
                  <p className="mt-3 font-semibold">Your cart is empty</p>
                  <p className={`mt-1 text-xs ${mutedText}`}>Add some products to place an order.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className={`flex gap-3 rounded-xl border p-3 ${isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-50'}`}
                    >
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        fallbackColor={primary}
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{product.name}</p>
                        <p className="text-xs font-semibold" style={{ color: isDark ? accent : primary }}>
                          {formatPrice(product.price, store.currency)}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => updateCartQty(product.id, -1)}
                            className="rounded border border-slate-300 p-1 hover:bg-slate-200 hover:text-slate-900"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold">{quantity}</span>
                          <button
                            onClick={() => updateCartQty(product.id, 1)}
                            className="rounded border border-slate-300 p-1 hover:bg-slate-200 hover:text-slate-900"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="ml-auto text-rose-500 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className={`border-t p-5 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <div className="mb-3 flex items-center justify-between text-base font-extrabold">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartTotal, store.currency)}</span>
                </div>
                <button
                  onClick={() => {
                    setCartOpen(false);
                    setOrderPlaced(null);
                    setCheckoutOpen(true);
                  }}
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow transition hover:opacity-90"
                  style={{ backgroundColor: primary }}
                >
                  Proceed to Checkout (Cash on Delivery)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {orderPlaced ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
                <h3 className="mt-3 text-xl font-extrabold">Order Confirmed!</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Order <span className="font-mono font-bold text-slate-900">{orderPlaced.orderNumber}</span> for{' '}
                  <strong>{formatPrice(orderPlaced.totalAmount, store.currency)}</strong> has been sent to {store.storeName}.
                </p>
                <button
                  onClick={() => setCheckoutOpen(false)}
                  className="mt-6 rounded-xl px-6 py-2.5 text-sm font-bold text-white"
                  style={{ backgroundColor: primary }}
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-extrabold">Checkout — {store.storeName}</h3>
                    <p className="text-xs text-slate-500">Payment Method: Cash on Delivery</p>
                  </div>
                  <button type="button" onClick={() => setCheckoutOpen(false)} className="rounded-lg p-1 hover:bg-slate-100">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="input-field"
                      placeholder="Ali Raza"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number *</label>
                    <input
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="input-field"
                      placeholder="+92 300 1234567"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email (optional)</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="input-field"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Shipping Address *</label>
                  <textarea
                    required
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="input-field"
                    placeholder="House, Street, Area, City"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Order Notes (optional)</label>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="input-field"
                    placeholder="Preferred delivery time, size note..."
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm font-bold">
                  <span>Order Total ({cartCount} items)</span>
                  <span>{formatPrice(cartTotal, store.currency)}</span>
                </div>

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow transition hover:opacity-90 disabled:opacity-60"
                  style={{ backgroundColor: primary }}
                >
                  {submittingOrder ? 'Placing Order...' : 'Place Order Now'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
