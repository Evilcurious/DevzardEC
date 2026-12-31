import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { getCurrentUser } from '@/lib/auth';
import { ROOT_DOMAIN } from '@/lib/constants';
import {
  Sparkles,
  Wrench,
  ShieldCheck,
  Rocket,
  type LucideIcon,
} from 'lucide-react';

type ChangeCategory = 'New' | 'Improved' | 'Fixed';

type ChangelogEntry = {
  version: string;
  date: string;
  title: string;
  summary: string;
  tags: string[];
  category: ChangeCategory;
  changes: { kind: ChangeCategory; text: string }[];
};

const CATEGORY_STYLES: Record<
  ChangeCategory,
  { icon: LucideIcon; badge: string; dot: string; pill: string }
> = {
  New: {
    icon: Sparkles,
    badge: 'bg-emerald-500/15 text-emerald-500',
    dot: 'bg-emerald-500',
    pill: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500',
  },
  Improved: {
    icon: Rocket,
    badge: 'bg-sky-500/15 text-sky-500',
    dot: 'bg-sky-500',
    pill: 'border-sky-500/30 bg-sky-500/10 text-sky-500',
  },
  Fixed: {
    icon: Wrench,
    badge: 'bg-amber-500/15 text-amber-500',
    dot: 'bg-amber-500',
    pill: 'border-amber-500/30 bg-amber-500/10 text-amber-500',
  },
};

const CHANGES: ChangelogEntry[] = [
  {
    version: '0.1.1',
    date: '2026-12-28',
    title: 'Per-Website Ports, Auto DNS & Resend Email',
    summary:
      'Pterodactyl-style per-website port assignment, automatic Cloudflare DNS provisioning for store subdomains, and the Resend email provider — plus polished navigation labeling.',
    tags: ['VPS', 'Cloudflare', 'Email', 'Navigation'],
    category: 'New',
    changes: [
      { kind: 'New', text: 'Pterodactyl-style per-website ports — every store is assigned a unique TCP port (40000–49999) for reverse-proxy routing.' },
      { kind: 'New', text: 'Automatic Cloudflare DNS provisioning — store subdomain A records are created on store creation (server IP auto-detected).' },
      { kind: 'New', text: 'Resend email provider — send transactional mail via the Resend API with a test-email verifier in Platform Setup.' },
      { kind: 'New', text: 'Manual DNS provisioning — provision DNS for any existing store from Admin → Platform Setup → Cloudflare.' },
      { kind: 'Improved', text: 'Navbar settings dropdown fonts unified — all menu items now use a consistent text size.' },
      { kind: 'Improved', text: 'Account page relabeled to "Profile"; navbar settings dropdown entry relabeled to "Admin Panel".' },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-12-28',
    title: 'Changelog Channel + Settings Menu',
    summary:
      'New merchant-only Changelog channel that surfaces release notes and product updates. The navbar now has a Settings button with an "Others" menu grouping Explore and Templates.',
    tags: ['Navigation', 'Merchant', 'Changelog'],
    category: 'New',
    changes: [
      { kind: 'New', text: 'Dedicated Changelog page at /changelog, visible to merchants and admins.' },
      { kind: 'New', text: 'Settings button in the navbar with an "Others" dropdown for Changelog, Merchant Admin, Template Maker, and Admin Panel.' },
    ],
  },
  {
    version: '0.0.9',
    date: '2026-12-28',
    title: 'Bewelz Template & Demo Store',
    summary:
      'The Bewelz jewelry template is now available alongside Dijla and Minimal. Existing databases get the Bewelz demo store backfilled automatically on load.',
    tags: ['Templates', 'Merchant'],
    category: 'New',
    changes: [
      { kind: 'New', text: 'Bewelz jewelry template with demo store and starter products.' },
      { kind: 'Improved', text: 'Templates backfilled automatically on existing databases.' },
    ],
  },
  {
    version: '0.0.8',
    date: '2026-12-28',
    title: 'Template Library Cleanup',
    summary:
      'Trimmed the template library back to the original Dijla and Minimal templates, removing the experimental additions.',
    tags: ['Templates'],
    category: 'Improved',
    changes: [
      { kind: 'Fixed', text: 'Removed 11 experimental Atelier-family templates, keeping only Dijla + Minimal.' },
      { kind: 'Fixed', text: 'Cleaned up demo stores and products tied to removed templates.' },
    ],
  },
  {
    version: '0.0.7',
    date: '2026-12-27',
    title: 'Authentication Hardening',
    summary:
      'Fixed OTP verification, numeric-only code sending, and Google + GitHub OAuth login flows with manual PKCE.',
    tags: ['Auth', 'Security'],
    category: 'Fixed',
    changes: [
      { kind: 'Fixed', text: 'OTP verification now handles both numeric codes and token-hash magic links.' },
      { kind: 'Fixed', text: 'Google + GitHub OAuth sign-in uses PKCE (RFC 7636) for secure code exchange.' },
      { kind: 'Improved', text: 'Email/password login now works without Supabase configured (local fallback).' },
    ],
  },
  {
    version: '0.0.6',
    date: '2026-12-26',
    title: 'DB-Backed Uploads & State',
    summary:
      'Upload routes and app state now persist through the Supabase-backed database layer, with demo seeding for fresh accounts.',
    tags: ['Infrastructure', 'Database'],
    category: 'Improved',
    changes: [
      { kind: 'Improved', text: 'Uploads and platform state persist to the Supabase-backed database.' },
      { kind: 'New', text: 'Demo seeding for fresh accounts with sample stores and products.' },
    ],
  },
];

export default async function ChangelogPage() {
  const user = await getCurrentUser();
  const isMerchant = Boolean(user && (user.isMerchant || user.role === 'admin'));

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-dz-border bg-dz-elevated text-sky-500">
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
              />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-dz-muted">
              Merchant Release Channel
            </p>
            <h1 className="text-3xl font-extrabold text-dz-text">Changelog</h1>
          </div>
        </div>

        <p className="mb-10 max-w-2xl text-sm leading-relaxed text-dz-muted">
          Release notes and product updates for merchants. Every update is logged here
          with its version, date, and a summary of what changed.
        </p>

        {!isMerchant ? (
          <div className="card-surface p-8 text-center">
            <h2 className="text-lg font-bold text-dz-text">Merchant Account Required</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-dz-muted">
              The Changelog channel is available to merchants only. Upgrade your account in Account
              Settings to unlock it.
            </p>
            <Link href="/account" className="btn-primary mt-6">
              Go to Account
            </Link>
          </div>
        ) : (
          <ol className="relative flex flex-col gap-6 border-l-2 border-dz-border pl-8">
            {CHANGES.map((entry) => {
              const CatIcon = CATEGORY_STYLES[entry.category].icon;
              return (
                <li key={entry.version} className="relative">
                  {/* Timeline dot */}
                  <span
                    className={`absolute -left-[41px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-dz-surface ${CATEGORY_STYLES[entry.category].dot}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  </span>

                  <div className="card-surface p-5 sm:p-6">
                    {/* Version + date + category */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-dz-accent/15 px-2.5 py-0.5 text-xs font-bold text-dz-accent">
                        v{entry.version}
                      </span>
                      <span className="text-xs text-dz-muted">{entry.date}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${CATEGORY_STYLES[entry.category].badge}`}
                      >
                        <CatIcon className="h-3 w-3" />
                        {entry.category}
                      </span>
                    </div>

                    {/* Title + summary */}
                    <h3 className="mt-2 text-lg font-bold text-dz-text">{entry.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-dz-muted">{entry.summary}</p>

                    {/* Tags */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-dz-border px-2 py-0.5 text-[11px] font-medium text-dz-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Detailed change list */}
                    {entry.changes.length > 0 && (
                      <ul className="mt-4 space-y-2 border-t border-dz-border pt-4">
                        {entry.changes.map((c, i) => {
                          const Style = CATEGORY_STYLES[c.kind];
                          const CIcon = Style.icon;
                          return (
                            <li key={i} className="flex items-start gap-2.5 text-sm">
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${Style.pill}`}
                              >
                                <CIcon className="h-3 w-3" />
                              </span>
                              <span className="text-dz-text/90">{c.text}</span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <p className="mt-10 text-center text-xs text-dz-muted">
          Stores run at <code className="text-dz-text">*.{ROOT_DOMAIN}</code>
        </p>
      </main>
    </div>
  );
}
