import type { TemplateId, ThemeMode } from './types';

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  badge: string;
  tagline: string;
  description: string;
  features: string[];
  defaultThemeMode: ThemeMode;
  defaultThemeColor: string;
  defaultAccentColor: string;
  defaultFontStyle: 'sans' | 'serif' | 'mono';
  previewGradient: string;
  isFlagship?: boolean;
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'bewelz',
    name: 'Bewelz E-commerce',
    badge: 'FLAGSHIP',
    tagline: 'Bold modern storefront with full Bewelz Admin Editor',
    description:
      'Designed specifically for high-converting online stores. Features a dramatic hero banner, announcement strip, smart category filters, product badges, quick-view modal, slide-out cart drawer, and instant checkout.',
    features: [
      'Split-screen live Admin Editor',
      'Custom announcement bar & hero',
      'Product badges & compare-at pricing',
      'Slide-out cart & COD checkout',
      'Dark & Light theme modes',
      'Mobile-first responsive grid',
    ],
    defaultThemeMode: 'light',
    defaultThemeColor: '#7c3aed',
    defaultAccentColor: '#f59e0b',
    defaultFontStyle: 'sans',
    previewGradient: 'from-violet-600 via-purple-600 to-fuchsia-500',
    isFlagship: true,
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
    defaultThemeMode: 'light',
    defaultThemeColor: '#18181b',
    defaultAccentColor: '#d97706',
    defaultFontStyle: 'serif',
    previewGradient: 'from-zinc-900 via-stone-700 to-amber-700',
  },
  {
    id: 'techgrid',
    name: 'Tech Nova Grid',
    badge: 'MODERN',
    tagline: 'Sharp dark-friendly grid built for gadgets & digital goods',
    description:
      'High-contrast cards, glowing accent highlights, and crisp specification-ready product layouts tailored for electronics, gaming, and tech drops.',
    features: [
      'Crisp tech-spec card layout',
      'Vibrant neon accent highlights',
      'Stock counter & quick-add button',
      'Sleek dark mode default',
      'Fast category pill switcher',
    ],
    defaultThemeMode: 'dark',
    defaultThemeColor: '#0ea5e9',
    defaultAccentColor: '#22c55e',
    defaultFontStyle: 'mono',
    previewGradient: 'from-slate-900 via-sky-700 to-emerald-500',
  },
];

export const COLOR_PALETTES = [
  { name: 'Bewelz Violet', primary: '#7c3aed', accent: '#f59e0b' },
  { name: 'Electric Sky', primary: '#0ea5e9', accent: '#22c55e' },
  { name: 'Crimson Drop', primary: '#e11d48', accent: '#fbbf24' },
  { name: 'Emerald Craft', primary: '#059669', accent: '#84cc16' },
  { name: 'Espresso Gold', primary: '#92400e', accent: '#f59e0b' },
  { name: 'Midnight Noir', primary: '#18181b', accent: '#a855f7' },
  { name: 'Indigo Pulse', primary: '#4f46e5', accent: '#06b6d4' },
  { name: 'Rosewood', primary: '#db2777', accent: '#f97316' },
];

export function getTemplateById(id: string): TemplateDefinition {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}
