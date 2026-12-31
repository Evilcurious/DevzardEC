'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Gem,
  Heart,
  Menu,
  PackageCheck,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  X,
  Plus,
  Minus,
} from 'lucide-react';
import type { Product, Store } from '@/lib/types';
import { formatPrice } from '@/lib/constants';

/* ------------------------------------------------------------------ */
/* Bewelz brand assets — same media library the bewelz branch uses.   */
/* ------------------------------------------------------------------ */
const MEDIA = 'https://bewelz.com/wp-content/uploads/';
const HERO_IMAGE = MEDIA + '2026/04/pexels-photo-31459472-31459472-scaled.jpg';
const STORY_IMAGE = MEDIA + '2026/04/pexels-photo-8306527-8306527-scaled.jpg';

const CATEGORY_BANNERS: Record<string, string> = {
  bracelets: MEDIA + '2026/06/WhatsApp-Image-2026-06-17-at-10.21.13-PM-1.webp',
  earings: MEDIA + '2026/06/WhatsApp-Image-2026-06-17-at-10.21.13-PM-2.webp',
  necklace: MEDIA + '2026/06/WhatsApp-Image-2026-06-17-at-10.21.14-PM.webp',
  pandent: STORY_IMAGE,
  rings: MEDIA + '2026/06/WhatsApp-Image-2026-06-17-at-10.21.14-PM-1.webp',
  bangles: MEDIA + '2026/06/WhatsApp-Image-2026-06-17-at-10.21.13-PM.webp',
};

const NAV = [
  { href: '#home', label: 'Home' },
  { href: '#shop', label: 'Shop' },
  { href: '#collections', label: 'Rings' },
  { href: '#collections', label: 'Necklaces' },
  { href: '#collections', label: 'Earrings' },
  { href: '#collections', label: 'Bracelets' },
  { href: '#collections', label: 'Bangles' },
  { href: '#story', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

const REVIEWS = [
  { name: 'JAli', quote: 'It was the best ever experience', image: CATEGORY_BANNERS.earings },
  { name: 'Mehak Irfan', quote: 'Everything was perfect', image: CATEGORY_BANNERS.necklace },
  { name: 'Esha', quote: 'I experienced the best', image: CATEGORY_BANNERS.rings },
];

const FREE_DELIVERY_ABOVE = 2999;

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */
interface BewelzStorefrontProps {
  store: Store;
  products: Product[];
  previewMode?: boolean;
  initialLiked?: boolean;
  initialBookmarked?: boolean;
}

interface CartItem {
  product: Product;
  quantity: number;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */
function discountPercent(price: number, compareAt: number): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round((1 - price / compareAt) * 100);
}

function summary(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > 160 ? clean.slice(0, 160) + '…' : clean;
}

/* ------------------------------------------------------------------ */
/* BewelzStorefront — faithful port of the Bewelz homepage.           */
/* ------------------------------------------------------------------ */
export function BewelzStorefront({
  store,
  products,
  previewMode = false,
  initialLiked = false,
  initialBookmarked = false,
}: BewelzStorefrontProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<{ name: string; image: string } | null>(null);
  const [cartPulse, setCartPulse] = useState(false);
  const [liked, setLiked] = useState(initialLiked);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);

  const [searchQ, setSearchQ] = useState('');
  const [quickQty, setQuickQty] = useState(1);
  const [quickImg, setQuickImg] = useState(0);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);

  /* ---- homepage product partitioning (mirrors bewelz page.tsx) ---- */
  const seen = new Set<string>();
  const unseen = (list: Product[]) =>
    list.filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

  const isNew = (p: Product) => p.badge === 'NEW' || p.badge === 'FEATURED';
  const isBest = (p: Product) => p.badge === 'BESTSELLER' || p.badge === 'POPULAR';
  const isSale = (p: Product) => p.oldPrice > 0;

  const latest = unseen(products.filter(isNew).slice(0, 4));
  const loved = unseen(products.filter(isBest).slice(0, 4));
  const saleProducts = products.filter(isSale);
  const biggestDiscounts = [...saleProducts].sort(
    (a, b) =>
      (discountPercent(b.price, b.oldPrice) ?? 0) - (discountPercent(a.price, a.oldPrice) ?? 0),
  );
  const discounts = unseen(biggestDiscounts.slice(0, 4));
  const saleFresh = unseen(saleProducts.slice(0, 4));

  /* ---- collections (fixed Bewelz set) ---- */
  const collections = [
    { slug: 'bracelets', name: 'Bracelets', image: CATEGORY_BANNERS.bracelets },
    { slug: 'earings', name: 'Earrings', image: CATEGORY_BANNERS.earings },
    { slug: 'necklace', name: 'Necklaces', image: CATEGORY_BANNERS.necklace },
    { slug: 'pandent', name: 'Pendants', image: CATEGORY_BANNERS.pandent },
    { slug: 'rings', name: 'Rings', image: CATEGORY_BANNERS.rings },
    { slug: 'bangles', name: 'Bangles', image: CATEGORY_BANNERS.bangles },
  ];

  /* ---- hero carousel ---- */
  const heroSlides = [HERO_IMAGE, CATEGORY_BANNERS.rings, CATEGORY_BANNERS.earings, STORY_IMAGE];
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion || heroPaused) return;
    const id = setInterval(
      () => setHeroIndex((i) => (i + 1) % heroSlides.length),
      5000,
    );
    return () => clearInterval(id);
  }, [reducedMotion, heroPaused, heroSlides.length]);

  const goHero = (dir: number) =>
    setHeroIndex((i) => (i + dir + heroSlides.length) % heroSlides.length);

  /* ---- pathname-driven close (mirrors bewelz Header) ---- */
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, []);

  /* ---- cart ops ---- */
  function addToCart(product: Product, qty = 1) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i,
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    setCartPulse(true);
    setTimeout(() => setCartPulse(false), 450);
    setToast({ name: product.name, image: product.imageUrl });
    setTimeout(() => setToast(null), 2200);
  }

  function updateQty(productId: string, qty: number) {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) => prev.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i)));
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }

  /* ---- search matches ---- */
  const matches = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }, [searchQ, products]);

  /* ---- quick view ---- */
  const quickProduct = products.find((p) => p.id === quickViewSlug) ?? null;

  useEffect(() => {
    setQuickQty(1);
    setQuickImg(0);
  }, [quickViewSlug]);

  const quickOff = quickProduct ? discountPercent(quickProduct.price, quickProduct.oldPrice) : null;

  return (
    <div className={`bewelz-scope ${previewMode ? 'min-h-[600px] rounded-xl overflow-hidden' : 'min-h-screen'} bg-white`}>
      {/* ===================== Announcement bar ===================== */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-bewelz-noir px-4 py-2 text-center text-sm text-white">
        <p>
          Free home delivery <span className="hidden min-[480px]:inline">on jewellery </span>above{' '}
          {formatPrice(FREE_DELIVERY_ABOVE, 'Rs.')}
        </p>
        <a href="#story" className="font-bold underline underline-offset-4 hover:text-bewelz-amber">
          Learn more
        </a>
      </div>

      {/* ===================== Header ===================== */}
      <header
        className={`glass ${previewMode ? 'relative' : 'sticky'} top-0 z-50 h-[76px] -mb-[76px] glass-dark text-white`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 md:px-8">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="grid h-11 w-11 place-items-center -ml-3 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>

          <a href="#home" aria-label="Bewelz home" className="flex h-11 items-center">
            <span className="font-display text-[2rem] leading-none">Bewelz</span>
          </a>

          <nav aria-label="Main" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {NAV.map((item, i) => (
              <a
                key={i}
                href={item.href}
                className="border-b-2 border-transparent py-1 text-[15px] transition-colors hover:border-bewelz-gold"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="-mr-3 flex items-center gap-1">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="grid h-11 w-11 place-items-center hidden sm:grid"
            >
              <Search className="h-5 w-5" />
            </button>
            <a href="#account" aria-label="My account" className="grid h-11 w-11 place-items-center hidden sm:grid">
              <User className="h-5 w-5" />
            </a>
            <a href="#wishlist" aria-label="Wishlist" className="grid h-11 w-11 place-items-center hidden sm:grid">
              <Heart className="h-5 w-5" />
              {cartCount === 0 ? null : null}
            </a>
            <button
              type="button"
              aria-label="Open cart"
              onClick={() => setCartOpen(true)}
              className={`grid h-11 w-11 place-items-center relative ${cartPulse ? 'cart-bounce' : ''}`}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-bewelz-gold px-1 text-[10px] font-bold text-bewelz-noir">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ===================== Hero ===================== */}
      <section
        id="home"
        className="group relative flex min-h-[450px] items-center justify-center overflow-hidden bg-bewelz-umber px-4 pb-20 pt-28 text-center text-white md:min-h-[496px] lg:min-h-[96vh]"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        onFocus={() => setHeroPaused(true)}
        onBlur={() => setHeroPaused(false)}
      >
        {heroSlides.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden={i !== heroIndex}
            loading={i === 0 ? undefined : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              opacity: i === heroIndex ? 1 : 0,
              transform: i === heroIndex ? 'scale(1.06)' : 'scale(1)',
              transition: 'opacity 1s ease, transform 6s ease',
            }}
          />
        ))}
        <div className="absolute inset-0 bg-bewelz-umber/60" />
        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => goHero(-1)}
          className="absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/40 text-white/85 transition hover:bg-white/10 md:grid md:opacity-0 md:group-hover:opacity-100 left-5"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => goHero(1)}
          className="absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/40 text-white/85 transition hover:bg-white/10 md:grid md:opacity-0 md:group-hover:opacity-100 right-5"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2.5">
          {heroSlides.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === heroIndex ? 'true' : undefined}
              onClick={() => setHeroIndex(i)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                i === heroIndex ? 'w-8 bg-bewelz-gold' : 'w-2.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
        <div className="relative max-w-[800px]">
          <p className="eyebrow text-bewelz-amber">Welcome to Bewelz</p>
          <h1 className="mt-5 text-balance font-display text-4xl leading-tight md:text-6xl lg:text-7xl">
            Best Products for Every Occasion
          </h1>
          <div aria-hidden className="mt-6 flex items-center justify-center gap-3">
            <span className="h-px w-14 bg-bewelz-gold" />
            <span className="h-2 w-2 rotate-45 bg-bewelz-gold" />
            <span className="h-px w-14 bg-bewelz-gold" />
          </div>
          <a href="#shop" className="pill pill-white mt-8">
            Shop now
          </a>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm text-white/85">
            <li className="flex items-center gap-2">
              <Truck aria-hidden className="h-4 w-4 shrink-0 text-bewelz-amber" />
              Free delivery above {formatPrice(FREE_DELIVERY_ABOVE, 'Rs.')}
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw aria-hidden className="h-4 w-4 shrink-0 text-bewelz-amber" />
              Easy returns within 3 days
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck aria-hidden className="h-4 w-4 shrink-0 text-bewelz-amber" />
              Hypoallergenic &amp; tarnish-free
            </li>
          </ul>
        </div>
      </section>

      {/* ===================== Explore Collection ===================== */}
      <section id="collections" className="bg-bewelz-cream">
        <div className="mx-auto max-w-[1207px] px-4 py-14 text-center md:px-8 lg:py-20">
          <p className="eyebrow text-bewelz-bronze">Shop by category</p>
          <h2 className="heading mt-3">Explore Our Collection</h2>
          <div aria-hidden className="mt-5 flex items-center justify-center gap-3">
            <span className="h-px w-14 bg-bewelz-gold/80" />
            <span className="h-2 w-2 rotate-45 bg-bewelz-gold" />
            <span className="h-px w-14 bg-bewelz-gold/80" />
          </div>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-bewelz-stone">
            Bracelets, earrings, necklaces, pendants, rings and bangles — choose a category and find
            your next favourite piece.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6 lg:mt-12 text-left">
            {collections.map((c) => (
              <a
                key={c.slug}
                href={`#collection-${c.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden bg-bewelz-umber shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgba(51,44,28,0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.image}
                  alt=""
                  loading="lazy"
                  className="img-zoom absolute inset-0 h-full w-full object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
                <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-bewelz-gold transition-transform duration-500 group-hover:scale-x-100 motion-reduce:transition-none" />
                <span className="pointer-events-none absolute inset-2.5 border border-white/60 opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none" />
                <span className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
                  <span className="block font-display text-xl leading-tight md:text-[1.35rem]">
                    {c.name}
                  </span>
                  <span className="mt-1.5 flex translate-y-1 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/90 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none">
                    Shop now
                    <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                  </span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== Product grids ===================== */}
      <ProductGrid
        title="Latest Collections"
        products={latest}
        href="#shop"
        onAddToCart={addToCart}
        onQuickView={setQuickViewSlug}
      />
      <ProductGrid
        title="Our Most Loved Pieces"
        products={loved}
        href="#shop"
        onAddToCart={addToCart}
        onQuickView={setQuickViewSlug}
      />

      {/* ===================== Brand story ===================== */}
      <section id="story" className="relative my-8 bg-bewelz-umber lg:min-h-[640px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={STORY_IMAGE}
          alt="Rose gold pendant with matching earrings"
          loading="lazy"
          className="h-72 w-full object-cover lg:absolute lg:inset-0 lg:h-full"
        />
        <div className="relative flex items-center bg-bewelz-umber px-6 py-14 text-white md:px-16 lg:ml-auto lg:min-h-[640px] lg:w-[53%] lg:bg-bewelz-umber/85 lg:py-[120px]">
          <div className="max-w-lg">
            <p className="eyebrow">Our Story</p>
            <h2 className="heading mt-4">For People Who Love Elegance</h2>
            <p className="mt-6 leading-relaxed text-white/90">
              At Bewelz, we create elegant, affordable jewellery designed to elevate your everyday
              style. From timeless classics to modern trends, our pieces are made to help you shine,
              celebrate special moments, and express your unique personality with confidence.
            </p>
            <a href="#story" className="pill pill-white mt-8">
              Get more
            </a>
          </div>
        </div>
      </section>

      <ProductGrid
        title="Exclusive Price Privileges"
        products={discounts}
        href="#shop"
        onAddToCart={addToCart}
        onQuickView={setQuickViewSlug}
      />
      <ProductGrid
        title="Sales Collection"
        products={saleFresh}
        href="#shop"
        onAddToCart={addToCart}
        onQuickView={setQuickViewSlug}
      />

      {/* ===================== Why choose us ===================== */}
      <section className="mx-auto max-w-[1207px] px-4 py-14 md:px-8 lg:py-20">
        <h2 className="heading mb-12 text-center">Why Choose Us</h2>
        <div className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#eae9ec]">
          {[
            { icon: ShieldCheck, title: 'Secure Payment', copy: 'Providing seamless and secure payments' },
            { icon: PackageCheck, title: 'Delivered With Care', copy: 'Delivered with care and love, to match your elegance' },
            { icon: Gem, title: 'Elegant Quality', copy: 'Elegant quality for elegant faces' },
          ].map((r) => (
            <div key={r.title} className="px-6 text-center">
              <r.icon aria-hidden className="mx-auto h-9 w-9 text-bewelz-gold" strokeWidth={1.4} />
              <h3 className="mt-4 text-base font-bold uppercase">{r.title}</h3>
              <p className="mt-2 text-[15px] text-bewelz-stone">{r.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== Best products ===================== */}
      <section className="bg-bewelz-cream px-4 py-14 text-center lg:py-20">
        <h2 className="heading">Bewelz: The Best Products</h2>
        <p className="mx-auto mt-6 max-w-3xl leading-relaxed text-bewelz-stone">
          Bewelz is your ultimate destination for online artificial jewellery shopping in Pakistan. We
          understand your love for elegant and stylish artificial jewellery, offering a diverse
          selection of stunning pieces that combines the latest trends. Whether you’re enhancing your
          everyday style or seeking the perfect piece for a special event, Bewelz has something for
          every occasion.
        </p>
      </section>

      {/* ===================== Testimonials ===================== */}
      <section className="px-4 py-16 text-center lg:py-[104px]">
        <h2 className="heading">What Our Customers Say</h2>
        <div aria-hidden className="mx-auto mt-6 h-0.5 w-10 bg-bewelz-gold" />
        <div className="mx-auto mt-10 flex max-w-3xl items-center justify-between gap-4">
          <button
            type="button"
            aria-label="Previous review"
            onClick={() => setHeroIndex((i) => (i - 1 + REVIEWS.length) % REVIEWS.length)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-bewelz-edge hover:border-bewelz-noir"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <figure aria-live="polite" className="min-h-[250px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={REVIEWS[heroIndex % REVIEWS.length].image}
              alt=""
              loading="lazy"
              className="mx-auto h-24 w-24 rounded-full bg-bewelz-cream object-cover"
            />
            <blockquote className="mt-6 text-balance text-xl leading-relaxed md:text-2xl">
              {`“${REVIEWS[heroIndex % REVIEWS.length].quote}”`}
            </blockquote>
            <figcaption className="mt-5 font-bold">{REVIEWS[heroIndex % REVIEWS.length].name}</figcaption>
          </figure>
          <button
            type="button"
            aria-label="Next review"
            onClick={() => setHeroIndex((i) => (i + 1) % REVIEWS.length)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-bewelz-edge hover:border-bewelz-noir"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-8 flex items-center justify-center gap-2.5">
          {REVIEWS.map((r, i) => (
            <button
              key={r.name}
              type="button"
              aria-label={`Show review ${i + 1} by ${r.name}`}
              aria-current={i === heroIndex % REVIEWS.length ? 'true' : undefined}
              onClick={() => setHeroIndex(i)}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                i === heroIndex % REVIEWS.length ? 'bg-bewelz-gold' : 'bg-bewelz-edge hover:bg-bewelz-stone'
              }`}
            />
          ))}
        </div>
      </section>

      {/* ===================== Footer ===================== */}
      <footer id="contact" className="bg-bewelz-noir text-white">
        <div className="mx-auto grid max-w-[1207px] gap-12 px-4 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.4fr] md:px-8">
          <div>
            <span className="font-display text-2xl font-bold">Bewelz</span>
            <p className="mt-4 text-white/75">To make you beautiful</p>
            <p className="mt-6 text-sm leading-7 text-white/75">
              Lahore, Pakistan
              <br />
              <a href="mailto:info@bewelz.com" className="hover:text-bewelz-amber">
                info@bewelz.com
              </a>
            </p>
          </div>
          <nav aria-label="Shop">
            <h2 className="font-display text-lg">Shop</h2>
            <ul className="mt-4 space-y-3">
              {[
                { href: '#collection-rings', label: 'Rings' },
                { href: '#collection-necklace', label: 'Necklaces' },
                { href: '#collection-earings', label: 'Earrings' },
                { href: '#collection-bracelets', label: 'Bracelets' },
                { href: '#collection-bangles', label: 'Bangles' },
              ].map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-[15px] text-white/75 hover:text-bewelz-amber">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Information">
            <h2 className="font-display text-lg">Information</h2>
            <ul className="mt-4 space-y-3">
              {[
                { href: '#story', label: 'About' },
                { href: '#contact', label: 'Contact' },
                { href: '#story', label: 'Shipping policy' },
                { href: '#story', label: 'Refunds and returns' },
                { href: '#story', label: 'Privacy policy' },
              ].map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-[15px] text-white/75 hover:text-bewelz-amber">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="font-display text-lg">Newsletter</h2>
            <p className="mt-4 text-[15px] text-white/75">
              New pieces and offers, straight to your inbox.
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="mt-5 space-y-3"
            >
              <input
                type="email"
                required
                aria-label="Email address"
                placeholder="Email address"
                className="h-12 w-full border border-white/40 bg-transparent px-4 placeholder:text-white/60"
              />
              <button type="submit" className="pill pill-white">
                Subscribe
              </button>
            </form>
          </div>
        </div>
        <p className="border-t border-white/15 px-4 py-6 text-center text-sm text-white/70">
          © {new Date().getFullYear()} Bewelz. All rights reserved.
        </p>
      </footer>

      {/* ===================== Overlays ===================== */}

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-[70]">
          <button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 bg-black/40"
            onClick={() => setCartOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-bewelz-edge px-6 py-5">
              <div>
                <p className="font-display text-2xl">Your Cart</p>
                <p className="text-sm text-bewelz-stone">
                  {cartCount === 1 ? '1 item' : `${cartCount} items`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close"
                className="-mr-3 grid h-11 w-11 place-items-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="mx-auto mb-4 h-8 w-8 text-bewelz-stone" />
                  <p className="text-bewelz-stone">Your cart is currently empty.</p>
                  <a href="#shop" onClick={() => setCartOpen(false)} className="pill mt-6">
                    Return to shop
                  </a>
                </div>
              ) : (
                <ul className="space-y-5">
                  {cart.map((item) => (
                    <li key={item.product.id} className="flex gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.product.imageUrl}
                        alt=""
                        className="h-24 w-24 bg-bewelz-cream object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-bewelz-noir">{item.product.name}</p>
                        <p className="mt-1 text-sm text-bewelz-stone">
                          {formatPrice(item.product.price, 'Rs.')}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#c9c5bd]">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              className="grid h-11 w-11 place-items-center"
                              onClick={() => updateQty(item.product.id, item.quantity - 1)}
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-7 text-center tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              className="grid h-11 w-11 place-items-center"
                              onClick={() => updateQty(item.product.id, item.quantity + 1)}
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                          <button
                            type="button"
                            className="py-2 text-sm text-bewelz-stone underline underline-offset-4"
                            onClick={() => removeFromCart(item.product.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {cart.length > 0 && (
              <div className="border-t border-bewelz-edge px-6 py-5">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-bewelz-stone">Subtotal</span>
                  <span className="font-medium text-bewelz-noir">
                    {formatPrice(cartSubtotal, 'Rs.')}
                  </span>
                </div>
                <div className="mb-4">
                  <FreeDeliveryHint subtotal={cartSubtotal} />
                </div>
                <button type="button" className="pill w-full" onClick={() => setCartOpen(false)}>
                  Checkout
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Search modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-[80]">
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/40"
            onClick={() => setSearchOpen(false)}
          />
          <div className="absolute inset-x-0 top-0 bg-white shadow-xl">
            <div className="mx-auto max-w-4xl px-4 py-8 md:px-8">
              <div className="flex items-center gap-3 border-b border-bewelz-edge pb-3">
                <Search className="h-5 w-5 text-bewelz-stone" />
                <input
                  autoFocus
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search products"
                  aria-label="Search products"
                  className="w-full bg-transparent py-2 text-lg outline-none placeholder:text-bewelz-stone"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="-mr-3 grid h-11 w-11 place-items-center"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6">
                {matches.length === 0 ? (
                  <p className="text-sm text-bewelz-stone">No products match your search.</p>
                ) : (
                  <ul className="space-y-3">
                    {matches.slice(0, 8).map((p) => (
                      <li key={p.id}>
                        <a
                          href="#shop"
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 hover:bg-bewelz-cream"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.imageUrl}
                            alt=""
                            className="h-16 w-16 bg-bewelz-cream object-cover"
                          />
                          <span>
                            <span className="block text-bewelz-noir">{p.name}</span>
                            <span className="text-xs text-bewelz-stone">{p.category}</span>
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick view modal */}
      {quickProduct && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/45"
            onClick={() => setQuickViewSlug(null)}
          />
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden bg-white shadow-2xl">
            <div className="grid max-h-[90vh] overflow-y-auto md:grid-cols-2">
              <div className="bg-bewelz-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={quickProduct.imageUrl}
                  alt={quickProduct.name}
                  className="h-72 w-full object-cover md:h-full"
                />
              </div>
              <div className="relative p-6 md:p-10">
                <button
                  type="button"
                  className="absolute right-4 top-4"
                  onClick={() => setQuickViewSlug(null)}
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
                <p className="text-bewelz-stone">{quickProduct.category}</p>
                <h3 className="font-display mt-2 text-3xl text-bewelz-noir">{quickProduct.name}</h3>
                <div className="mt-3">
                  <span className="inline-flex flex-wrap items-baseline gap-x-2 text-2xl">
                    {quickProduct.oldPrice > 0 && quickOff ? (
                      <del className="text-lg text-bewelz-stone">
                        {formatPrice(quickProduct.oldPrice, 'Rs.')}
                      </del>
                    ) : null}
                    <span className="font-bold">{formatPrice(quickProduct.price, 'Rs.')}</span>
                    {quickOff ? (
                      <span className="text-sm font-bold text-bewelz-bronze">-{quickOff}%</span>
                    ) : null}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-bewelz-stone">
                  {summary(quickProduct.description)}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-full border border-[#c9c5bd]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      className="grid h-11 w-11 place-items-center"
                      onClick={() => setQuickQty((q) => Math.max(1, q - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-7 text-center tabular-nums">{quickQty}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      className="grid h-11 w-11 place-items-center"
                      onClick={() => setQuickQty((q) => q + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="pill pill-cart flex-1"
                    onClick={() => {
                      addToCart(quickProduct, quickQty);
                      setQuickViewSlug(null);
                    }}
                  >
                    Add to cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-white">
            <div className="flex items-center justify-between border-b border-bewelz-edge px-5 py-5">
              <span className="font-display text-[2rem] leading-none">Bewelz</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="-mr-3 grid h-11 w-11 place-items-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-6">
              {[...NAV, { href: '#account', label: 'My account' }, { href: '#wishlist', label: 'Wishlist' }].map(
                (item, i) => (
                  <a
                    key={i}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block border-b border-bewelz-edge py-3.5"
                  >
                    {item.label}
                  </a>
                ),
              )}
              <button
                type="button"
                className="mt-6 flex min-h-11 items-center gap-2"
                onClick={() => {
                  setMenuOpen(false);
                  setSearchOpen(true);
                }}
              >
                <Search className="h-4 w-4" /> Search
              </button>
            </nav>
          </aside>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[90] flex w-[min(92vw,360px)] items-center gap-3 border border-bewelz-edge bg-white p-4 shadow-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={toast.image} alt="" className="h-14 w-14 bg-bewelz-cream object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-bewelz-stone">Added to your cart</p>
            <p className="truncate font-bold">{toast.name}</p>
          </div>
          <button
            type="button"
            className="shrink-0 text-sm font-bold underline underline-offset-4"
            onClick={() => setCartOpen(true)}
          >
            View cart
          </button>
        </div>
      )}

      {/* Like / bookmark (Devzard store interactions, kept subtle) */}
      {!previewMode && (
        <div className="fixed bottom-5 left-5 z-[90] hidden items-center gap-2 sm:flex">
          <button
            onClick={() => setLiked((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold transition ${
              liked ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-bewelz-edge bg-white text-bewelz-stone'
            }`}
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
            {store.likesCount || 0}
          </button>
          <button
            onClick={() => setBookmarked((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold transition ${
              bookmarked ? 'border-bewelz-gold bg-bewelz-gold/10 text-bewelz-bronze' : 'border-bewelz-edge bg-white text-bewelz-stone'
            }`}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ProductCard + ProductGrid (faithful to bewelz ProductCard.tsx)     */
/* ------------------------------------------------------------------ */
function ProductCard({
  product,
  onAddToCart,
  onQuickView,
}: {
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (productId: string) => void;
}) {
  const [added, setAdded] = useState(false);
  const off = discountPercent(product.price, product.oldPrice);
  const onSale = product.oldPrice > 0 || off;

  function handleAdd() {
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article className="group flex flex-col border border-bewelz-edge bg-white text-center shadow-[0_1px_3px_rgba(51,44,28,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-20px_rgba(51,44,28,0.4)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative overflow-hidden bg-bewelz-cream">
        <a href="#shop" className="block aspect-square">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="img-zoom h-full w-full object-cover"
          />
        </a>
        {onSale ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-bewelz-gold px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-bewelz-noir shadow-sm">
            Sale
          </span>
        ) : null}
        <div className="absolute right-2 top-2 flex flex-col gap-2">
          <button
            type="button"
            aria-label={`Quick view: ${product.name}`}
            onClick={() => onQuickView(product.id)}
            className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-[0_2px_8px_rgba(51,44,28,0.2)] transition-opacity hover:text-bewelz-bronze focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
          >
            <Eye className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center px-3 pb-5 pt-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-bewelz-bronze">
          {product.category}
        </p>
        <a
          href="#shop"
          className="mt-1.5 flex min-h-10 items-center justify-center text-base font-bold leading-snug hover:text-bewelz-bronze md:min-h-[2.6rem] md:text-lg"
        >
          {product.name}
        </a>
        <div className="mb-4 mt-2 [&>span]:justify-center">
          <span className="inline-flex flex-wrap items-baseline gap-x-2 justify-center">
            {product.oldPrice > 0 && off ? (
              <del className="text-sm text-bewelz-stone">{formatPrice(product.oldPrice, 'Rs.')}</del>
            ) : null}
            <span className="font-bold">{formatPrice(product.price, 'Rs.')}</span>
            {off ? <span className="text-sm font-bold text-bewelz-bronze">-{off}%</span> : null}
          </span>
        </div>
        <span aria-hidden className="mb-4 mt-auto h-px w-8 self-center bg-bewelz-gold/70" />
        <button type="button" onClick={handleAdd} className="pill pill-cart px-5">
          {added ? 'Added' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}

function ProductGrid({
  title,
  products,
  href,
  onAddToCart,
  onQuickView,
}: {
  title: string;
  products: Product[];
  href?: string;
  onAddToCart: (product: Product) => void;
  onQuickView: (productId: string) => void;
}) {
  if (products.length === 0) return null;
  return (
    <section className="mx-auto max-w-[1207px] px-4 py-12 md:px-8 lg:py-16">
      <div className="mb-9 flex items-center max-[359px]:flex-wrap justify-between gap-4">
        <div className="min-w-0">
          <h2 className="heading">{title}</h2>
          <div aria-hidden className="mt-3 h-0.5 w-10 bg-bewelz-gold" />
        </div>
        {href ? (
          <a href={href} className="pill shrink-0">
            Shop now
          </a>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onAddToCart={onAddToCart}
            onQuickView={onQuickView}
          />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Free delivery hint                                                  */
/* ------------------------------------------------------------------ */
function FreeDeliveryHint({ subtotal }: { subtotal: number }) {
  const remaining = Math.max(0, FREE_DELIVERY_ABOVE - subtotal);
  if (remaining <= 0) {
    return (
      <p className="text-sm text-bewelz-bronze">
        ✓ You’ve unlocked free delivery on your order!
      </p>
    );
  }
  return (
    <p className="text-sm text-bewelz-stone">
      Add {formatPrice(remaining, 'Rs.')} more for free delivery.
    </p>
  );
}
