import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { getCurrentUser } from '@/lib/auth';
import { ROOT_DOMAIN } from '@/lib/constants';

type ChangelogEntry = {
  version: string;
  date: string;
  title: string;
  summary: string;
  tags: string[];
};

const CHANGES: ChangelogEntry[] = [
  {
    version: '2.4.0',
    date: '2026-12-28',
    title: 'Changelog channel + Settings menu',
    summary:
      'New merchant-only Changelog channel that surfaces release notes and product updates. The navbar now has a Settings button with an "Others" menu grouping Explore and Templates.',
    tags: ['Navigation', 'Merchant', 'Changelog'],
  },
  {
    version: '2.3.0',
    date: '2026-12-28',
    title: 'Bewelz template & demo store',
    summary:
      'The Bewelz jewelry template is now available alongside Dijla and Minimal. Existing databases get the Bewelz demo store backfilled automatically on load.',
    tags: ['Templates', 'Merchant'],
  },
  {
    version: '2.2.0',
    date: '2026-12-28',
    title: 'Template cleanup',
    summary:
      'Trimmed the template library back to the original Dijla and Minimal templates, removing the experimental additions.',
    tags: ['Templates'],
  },
  {
    version: '2.1.0',
    date: '2026-12-27',
    title: 'Authentication hardening',
    summary:
      'Fixed OTP verification, numeric-only code sending, and Google + GitHub OAuth login flows with manual PKCE.',
    tags: ['Auth', 'Security'],
  },
  {
    version: '2.0.0',
    date: '2026-12-26',
    title: 'DB-backed uploads & state',
    summary:
      'Upload routes and app state now persist through the Supabase-backed database layer, with demo seeding for fresh accounts.',
    tags: ['Infrastructure', 'Database'],
  },
];

export default async function ChangelogPage() {
  const user = await getCurrentUser();
  const isMerchant = Boolean(user && (user.isMerchant || user.role === 'admin'));

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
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
          Release notes and product updates for merchants. This channel is only visible to
          merchant accounts.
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
            {CHANGES.map((entry) => (
              <li key={entry.version} className="relative">
                <span className="absolute -left-[41px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-dz-accent bg-dz-surface">
                  <span className="h-1.5 w-1.5 rounded-full bg-dz-accent" />
                </span>
                <div className="card-surface p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-dz-accent/15 px-2 py-0.5 text-xs font-bold text-dz-accent">
                      v{entry.version}
                    </span>
                    <span className="text-xs text-dz-muted">{entry.date}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-dz-text">{entry.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-dz-muted">{entry.summary}</p>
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
                </div>
              </li>
            ))}
          </ol>
        )}

        <p className="mt-10 text-center text-xs text-dz-muted">
          Stores run at <code className="text-dz-text">*.{ROOT_DOMAIN}</code>
        </p>
      </main>
    </div>
  );
}
