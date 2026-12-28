import React from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { ROOT_DOMAIN } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-lg font-extrabold text-slate-900">Devzard</span>
          </div>
          <p className="text-sm text-slate-500">
            Free online store hosting, free <span className="font-mono text-xs text-slate-700">*.{ROOT_DOMAIN}</span>{' '}
            subdomains, and the Bewelz live e-commerce editor for modern merchants.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Platform</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>
              <Link href="/" className="hover:text-brand-600">
                Explore Stores
              </Link>
            </li>
            <li>
              <Link href="/templates" className="hover:text-brand-600">
                Bewelz Template
              </Link>
            </li>
            <li>
              <Link href="/merchant" className="hover:text-brand-600">
                Merchant Dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Account</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>
              <Link href="/register" className="hover:text-brand-600">
                Create Free Account
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-brand-600">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-brand-600">
                Account Settings
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Hosting</h4>
          <p className="text-sm text-slate-500">
            Built to run locally or on your own VPS with wildcard subdomain routing and optional Google OAuth.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Devzard ({ROOT_DOMAIN}). All rights reserved.
      </div>
    </footer>
  );
}
