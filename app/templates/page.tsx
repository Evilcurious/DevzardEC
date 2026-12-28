'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Sparkles, ArrowRight, Eye } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TEMPLATES } from '@/lib/templates';
import { useAuth } from '@/components/AuthProvider';

const DEMO_PREVIEW_LINKS: Record<string, string> = {
  bewelz: '/store/bewelz-fashion',
  minimal: '/store/homehaven',
  techgrid: '/store/technova',
};

const TEMPLATE_GRADIENTS: Record<string, string> = {
  bewelz: 'from-black via-zinc-900 to-zinc-700',
  minimal: 'from-zinc-800 via-neutral-700 to-stone-500',
  techgrid: 'from-black via-slate-900 to-sky-900',
};

export default function TemplatesPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-dz-bg text-dz-text">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-dz-border bg-dz-elevated px-3 py-1 text-xs font-bold text-sky-500">
            <Sparkles className="h-3.5 w-3.5" /> Free E-Commerce Templates
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-dz-text sm:text-5xl">
            Pick Your Store Template
          </h1>
          <p className="mt-3 text-base text-dz-muted">
            Launch instantly with our flagship <strong className="text-dz-text">Bewelz E-commerce</strong> template —
            complete with a private Merchant Admin Editor to customize your store name, theme, hero, products, and domain.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className={`card-surface flex flex-col overflow-hidden rounded-3xl transition hover:-translate-y-1 hover:shadow-xl ${
                tpl.isFlagship ? 'border-sky-500 ring-2 ring-sky-500/20' : ''
              }`}
            >
              <div
                className={`relative h-48 bg-gradient-to-br p-6 text-white ${
                  TEMPLATE_GRADIENTS[tpl.id] || tpl.previewGradient
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wider backdrop-blur">
                    {tpl.badge}
                  </span>
                  {tpl.isFlagship && (
                    <span className="rounded-full bg-sky-400 px-2.5 py-0.5 text-[10px] font-extrabold text-black">
                      RECOMMENDED
                    </span>
                  )}
                </div>
                <div className="mt-6 rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                  <div className="mb-2 flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-white/50" />
                    <span className="h-2 w-2 rounded-full bg-white/50" />
                    <span className="h-2 w-2 rounded-full bg-white/50" />
                  </div>
                  <div className="h-3 w-2/3 rounded bg-white/40" />
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <div className="h-12 rounded-lg bg-white/20" />
                    <div className="h-12 rounded-lg bg-white/20" />
                    <div className="h-12 rounded-lg bg-white/20" />
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-xl font-extrabold text-dz-text">{tpl.name}</h2>
                <p className="mt-1 text-xs font-semibold text-sky-500">{tpl.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-dz-muted">{tpl.description}</p>

                <ul className="mt-5 flex-1 space-y-2">
                  {tpl.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2 text-xs font-medium text-dz-text">
                      <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex gap-2.5">
                  <Link href={DEMO_PREVIEW_LINKS[tpl.id] || '/'} className="btn-secondary flex-1 text-xs">
                    <Eye className="h-3.5 w-3.5" /> Live Demo
                  </Link>
                  <Link
                    href={user ? `/merchant?template=${tpl.id}` : '/register'}
                    className="btn-primary flex-1 text-xs"
                  >
                    Use Template <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
