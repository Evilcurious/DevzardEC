import type { Ad, Product, Store, TemplateRecord } from './types';
import { formatPrice, formatStoreUrl } from './constants';

export type TemplateDefinition = TemplateRecord;

const SEED_TIME = '2026-12-01T00:00:00.000Z';

export const TEMPLATES: TemplateRecord[] = [
  {
    id: 'dijla',
    name: 'Dijla Fresh Market',
    badge: 'FLAGSHIP',
    tagline: 'Editorial organic storefront ported from the store branch',
    description:
      'Signature forest-green & warm-cream storefront inspired by the Dijla Ravi website on the store branch. Features botanical editorial hero with Playfair Display headings, frosted glass header, category showcase cards, discount badges, Quick View modal, brand promises, promo banner, and slide-out COD cart.',
    features: [
      'Ported directly from the store branch',
      'Forest green, cream & gold editorial palette',
      'Hero showcase with fresh seal & dual CTAs',
      'Category spotlight cards & quick-view modal',
      'Split-screen live Merchant Editor',
      'Slide-out cart & Cash-on-Delivery checkout',
    ],
    kind: 'builtin',
    baseTemplate: 'dijla',
    defaultThemeMode: 'light',
    defaultThemeColor: '#163d2b',
    defaultAccentColor: '#e9b949',
    defaultFontStyle: 'serif',
    previewGradient: 'from-[#0f2c1f] via-[#163d2b] to-[#6f9b55]',
    previewImage: '/templates/dijla/hero.webp',
    isFlagship: true,
    isBuiltIn: true,
    isHidden: false,
    author: 'Devzard (store branch)',
    version: '2.0.0',
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  },
  {
    id: 'minimal',
    name: 'Minimal Luxe',
    badge: 'EDITORIAL',
    tagline: 'Clean gallery-inspired layout for boutique brands',
    description:
      'Airy spacing, serif typography, and framed product photography ideal for fashion labels, jewelry, home decor, and artisan shops.',
    features: [
      'Editorial split hero',
      'Spacious minimalist product cards',
      'Refined serif/sans pairing',
      'Focused single-column checkout',
      'Built-in wishlist & sharing',
    ],
    kind: 'builtin',
    baseTemplate: 'minimal',
    defaultThemeMode: 'light',
    defaultThemeColor: '#18181b',
    defaultAccentColor: '#a1a1aa',
    defaultFontStyle: 'serif',
    previewGradient: 'from-zinc-800 via-neutral-700 to-stone-500',
    isBuiltIn: true,
    isHidden: false,
    author: 'Devzard',
    version: '1.0.0',
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  },
  {
    id: 'bewelz',
    name: 'Bewelz Jewelry',
    badge: 'JEWELRY',
    tagline: 'To make you beautiful',
    description:
      'The exact Bewelz jewelry website ported from the Bewelz branch — an elegant artificial-jewellery store for Pakistan. Full-bleed umber hero carousel, frosted-glass header, "Explore Our Collection" category grid, Latest Collections / Most Loved / Sale product showcases, brand story, Why Choose Us, customer testimonials, and a full Bewelz footer with newsletter.',
    features: [
      'Ported directly from the Bewelz branch (exact site)',
      'Umber, cream & gold jewelry palette (noir/umber/gold/bronze)',
      'Auto-rotating full-bleed hero carousel with gold accents',
      'Trust promise strip: free delivery, 3-day returns, hypoallergenic',
      '6-category "Explore Our Collection" grid',
      'Latest / Most Loved / Sale product grids with Quick View',
      'Brand story, Why Choose Us & customer testimonials',
      'Playfair Display SC + Lato typography pairing',
      'Slide-out cart, search, quick-view & mobile menu',
    ],
    kind: 'builtin',
    baseTemplate: 'bewelz',
    defaultThemeMode: 'light',
    defaultThemeColor: '#332c1c',
    defaultAccentColor: '#dc9a0e',
    defaultFontStyle: 'serif',
    previewGradient: 'from-[#332c1c] via-[#875a00] to-[#dc9a0e]',
    previewImage:
      'https://bewelz.com/wp-content/uploads/2026/04/pexels-photo-31459472-31459472-scaled.jpg',
    isBuiltIn: true,
    isHidden: false,
    author: 'Devzard (bewelz branch)',
    version: '2.0.0',
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  },
];

export const COLOR_PALETTES = [
  { name: 'Dijla Heritage', primary: '#163d2b', accent: '#e9b949' },
  { name: 'Sage Garden', primary: '#2d5a40', accent: '#8cb369' },
  { name: 'Terracotta Market', primary: '#7c2d12', accent: '#eab308' },
  { name: 'Obsidian Cyan', primary: '#18181b', accent: '#0ea5e9' },
  { name: 'Pure Noir', primary: '#09090b', accent: '#d4d4d8' },
  { name: 'Brushed Silver', primary: '#334155', accent: '#94a3b8' },
  { name: 'Ocean Fresh', primary: '#0c4a6e', accent: '#38bdf8' },
  { name: 'Blush Atelier', primary: '#831843', accent: '#f59e0b' },
  { name: 'Bewelz Gold', primary: '#061536', accent: '#dc9a0e' },
];

export function getTemplateById(id: string, customList?: TemplateRecord[]): TemplateRecord {
  const pool = customList && customList.length > 0 ? customList : TEMPLATES;
  return pool.find((t) => t.id === id) || TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeCssColor(value: string, fallback: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test((value || '').trim()) ? value.trim() : fallback;
}

function safeImgUrl(url: string): string {
  const u = (url || '').trim();
  if (!u) return '';
  if (u.startsWith('/')) return u;
  try {
    const parsed = new URL(u);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.toString();
    return '';
  } catch {
    return '';
  }
}

export function renderCustomTemplateHtml(
  rawHtml: string,
  store: Store,
  products: Product[],
  ads: Ad[] = []
): string {
  let out = rawHtml || '';

  // Handle {{#products}}...{{/products}} loop
  out = out.replace(/\{\{#products\}\}([\s\S]*?)\{\{\/products\}\}/g, (_match, block: string) => {
    if (!products || products.length === 0) {
      return '<p style="opacity:0.65;text-align:center;padding:24px;">No products added yet. Add products from your Merchant Dashboard.</p>';
    }
    return products
      .map((p) => {
        const discount =
          p.oldPrice > p.price && p.oldPrice > 0 ? `-${Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)}%` : '';
        return block
          .replace(/\{\{product\.id\}\}/g, escapeHtml(p.id))
          .replace(/\{\{product\.name\}\}/g, escapeHtml(p.name))
          .replace(/\{\{product\.price\}\}/g, escapeHtml(formatPrice(p.price, store.currency)))
          .replace(/\{\{product\.priceRaw\}\}/g, escapeHtml(String(p.price)))
          .replace(
            /\{\{product\.oldPrice\}\}/g,
            p.oldPrice > p.price ? escapeHtml(formatPrice(p.oldPrice, store.currency)) : ''
          )
          .replace(/\{\{product\.imageUrl\}\}/g, escapeHtml(safeImgUrl(p.imageUrl)))
          .replace(/\{\{product\.description\}\}/g, escapeHtml(p.description))
          .replace(/\{\{product\.category\}\}/g, escapeHtml(p.category))
          .replace(/\{\{product\.stock\}\}/g, escapeHtml(String(p.stock)))
          .replace(/\{\{product\.badge\}\}/g, escapeHtml(p.badge || discount));
      })
      .join('\n');
  });

  // Handle optional {{#ads}}...{{/ads}} loop
  out = out.replace(/\{\{#ads\}\}([\s\S]*?)\{\{\/ads\}\}/g, (_match, block: string) => {
    if (!store.showAds || !ads || ads.length === 0) return '';
    return ads
      .map((ad) =>
        block
          .replace(/\{\{ad\.title\}\}/g, escapeHtml(ad.title))
          .replace(/\{\{ad\.description\}\}/g, escapeHtml(ad.description))
          .replace(/\{\{ad\.linkUrl\}\}/g, escapeHtml(safeImgUrl(ad.linkUrl) || '#'))
          .replace(/\{\{ad\.ctaText\}\}/g, escapeHtml(ad.ctaText || 'Learn More'))
          .replace(/\{\{ad\.badgeText\}\}/g, escapeHtml(ad.badgeText || 'Sponsored'))
      )
      .join('\n');
  });

  // Replace store-level placeholders
  const tokens: Record<string, string> = {
    storeName: escapeHtml(store.storeName),
    subdomain: escapeHtml(store.subdomain),
    storeUrl: escapeHtml(formatStoreUrl(store.subdomain)),
    tagline: escapeHtml(store.tagline),
    description: escapeHtml(store.description),
    category: escapeHtml(store.category),
    currency: escapeHtml(store.currency || 'Rs.'),
    themeMode: escapeHtml(store.themeMode || 'light'),
    themeColor: safeCssColor(store.themeColor, '#18181b'),
    accentColor: safeCssColor(store.accentColor, '#0ea5e9'),
    heroTitle: escapeHtml(store.heroTitle || store.storeName),
    heroSubtitle: escapeHtml(store.heroSubtitle || store.tagline),
    heroCtaText: escapeHtml(store.heroCtaText || 'Shop Now'),
    heroImage: escapeHtml(safeImgUrl(store.heroImage)),
    logoUrl: escapeHtml(safeImgUrl(store.logoUrl)),
    announcement: store.showAnnouncement ? escapeHtml(store.announcement) : '',
    contactEmail: escapeHtml(store.contactEmail),
    contactPhone: escapeHtml(store.contactPhone),
    productsCount: escapeHtml(String(products.length)),
    year: String(new Date().getFullYear()),
  };

  for (const [k, v] of Object.entries(tokens)) {
    out = out.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), v);
  }

  return out;
}

export const STARTER_CUSTOM_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{storeName}} — Powered by Devzard</title>
  <style>
    :root {
      --primary: {{themeColor}};
      --accent: {{accentColor}};
      --bg: #ffffff;
      --surface: #f4f4f5;
      --text: #09090b;
      --muted: #52525b;
      --border: #e4e4e7;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, 'Inter', sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .announcement {
      background: var(--primary);
      color: #fff;
      text-align: center;
      padding: 8px 16px;
      font-size: 12px;
      font-weight: 600;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 1200px;
      margin: 0 auto;
      padding: 18px 20px;
      border-bottom: 1px solid var(--border);
    }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
    .domain { font-family: monospace; font-size: 11px; color: var(--muted); }
    .hero {
      max-width: 1200px;
      margin: 28px auto;
      padding: 0 20px;
    }
    .hero-box {
      position: relative;
      border-radius: 24px;
      overflow: hidden;
      min-height: 320px;
      display: flex;
      align-items: flex-end;
      background: linear-gradient(135deg, #09090b, var(--primary));
      color: #fff;
    }
    .hero-box img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.45;
    }
    .hero-content {
      position: relative;
      z-index: 2;
      padding: 36px;
      max-width: 640px;
    }
    .pill {
      display: inline-block;
      background: var(--accent);
      color: #000;
      font-size: 11px;
      font-weight: 800;
      padding: 4px 12px;
      border-radius: 999px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }
    h1 { font-size: clamp(28px, 4vw, 44px); font-weight: 800; line-height: 1.1; }
    .hero-content p { margin-top: 10px; opacity: 0.9; font-size: 15px; }
    .cta {
      display: inline-block;
      margin-top: 18px;
      background: #fff;
      color: #000;
      text-decoration: none;
      font-weight: 700;
      font-size: 13px;
      padding: 11px 22px;
      border-radius: 12px;
    }
    .section { max-width: 1200px; margin: 40px auto; padding: 0 20px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    .card {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 18px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .card img { width: 100%; aspect-ratio: 1; object-fit: cover; background: var(--surface); }
    .card-body { padding: 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .badge {
      display: inline-block;
      align-self: flex-start;
      background: var(--accent);
      color: #000;
      font-size: 10px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 6px;
    }
    .title { font-size: 15px; font-weight: 700; }
    .desc { font-size: 12px; color: var(--muted); flex: 1; }
    .price-row { display: flex; align-items: baseline; gap: 8px; margin-top: 4px; }
    .price { font-size: 16px; font-weight: 800; color: var(--primary); }
    .old-price { font-size: 12px; color: var(--muted); text-decoration: line-through; }
    .ad-box {
      background: #09090b;
      color: #fff;
      border-radius: 16px;
      padding: 18px 22px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .ad-box a { background: var(--accent); color: #000; padding: 8px 16px; border-radius: 10px; font-weight: 700; font-size: 12px; text-decoration: none; }
    footer {
      border-top: 1px solid var(--border);
      text-align: center;
      padding: 28px 20px;
      margin-top: 50px;
      font-size: 12px;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <div class="announcement">{{announcement}}</div>
  <header>
    <div>
      <div class="brand">{{storeName}}</div>
      <div class="domain">{{storeUrl}}</div>
    </div>
    <div style="font-size:12px;font-weight:600;">{{productsCount}} Products</div>
  </header>

  <section class="hero">
    <div class="hero-box">
      <img src="{{heroImage}}" alt="{{storeName}}" />
      <div class="hero-content">
        <span class="pill">{{category}}</span>
        <h1>{{heroTitle}}</h1>
        <p>{{heroSubtitle}}</p>
        <a href="#products" class="cta">{{heroCtaText}}</a>
      </div>
    </div>
  </section>

  <section class="section" id="products">
    {{#ads}}
    <div class="ad-box">
      <div>
        <div style="font-size:10px;text-transform:uppercase;color:#38bdf8;font-weight:800;">{{ad.badgeText}}</div>
        <div style="font-weight:800;font-size:15px;">{{ad.title}}</div>
        <div style="font-size:12px;opacity:0.8;">{{ad.description}}</div>
      </div>
      <a href="{{ad.linkUrl}}" target="_blank" rel="noopener noreferrer">{{ad.ctaText}}</a>
    </div>
    {{/ads}}

    <h2 style="font-size:24px;font-weight:800;">Products</h2>
    <p style="font-size:13px;color:var(--muted);">{{tagline}}</p>

    <div class="grid">
      {{#products}}
      <div class="card">
        <img src="{{product.imageUrl}}" alt="{{product.name}}" />
        <div class="card-body">
          <span class="badge">{{product.badge}}</span>
          <div class="title">{{product.name}}</div>
          <div class="desc">{{product.description}}</div>
          <div class="price-row">
            <span class="price">{{product.price}}</span>
            <span class="old-price">{{product.oldPrice}}</span>
          </div>
          <div style="font-size:11px;color:var(--muted);">In stock: {{product.stock}}</div>
        </div>
      </div>
      {{/products}}
    </div>
  </section>

  <footer>
    © {{year}} <strong>{{storeName}}</strong> · {{contactEmail}} · Powered by <strong>Devzard</strong>
  </footer>
</body>
</html>`;
