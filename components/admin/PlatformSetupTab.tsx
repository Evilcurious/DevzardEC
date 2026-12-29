'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Loader2,
  Globe,
  ShieldCheck,
  Mail,
  Sliders,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  ExternalLink,
  Database,
} from 'lucide-react';
import { useToast } from '@/components/ToastProvider';

interface AdminSettingsPayload {
  siteName: string;
  rootDomain: string;
  publicAppUrl: string;
  defaultCurrency: string;
  supportEmail: string;
  registrationEnabled: boolean;
  allowMerchants: boolean;
  defaultAdsOnNewStores: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  globalBannerEnabled: boolean;
  globalBannerText: string;
  supabaseEnabled: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
  hasSupabaseAnonKey?: boolean;
  supabaseAnonKeyPreview?: string;
  hasSupabaseServiceRoleKey?: boolean;
  supabaseServiceRoleKeyPreview?: string;
  supabaseGoogleEnabled: boolean;
  supabaseGitHubEnabled: boolean;
  supabaseEmailPasswordEnabled: boolean;
  supabaseEmailSignupEnabled: boolean;
  supabaseEmailOtpEnabled: boolean;
  smtpEnabled: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPassword: string;
  hasSmtpPassword?: boolean;
  smtpPasswordPreview?: string;
  smtpFromEmail: string;
  smtpFromName: string;
}

interface ComputedInfo {
  supabaseConfigured: boolean;
  supabaseRedirectUri: string;
  supabaseSiteUrl: string;
  supabaseSource: string;
  googleProviderEnabled: boolean;
  githubProviderEnabled: boolean;
  smtpConfigured: boolean;
  totalUsers: number;
  totalStores: number;
  totalTemplates: number;
  activeTemplates: number;
  nodeVersion: string;
  storageMode: string;
}

interface DiagnosticCheck {
  label: string;
  ok: boolean;
  detail: string;
}

export function PlatformSetupTab({ onSaved }: { onSaved?: () => void }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [checks, setChecks] = useState<DiagnosticCheck[] | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showAnonKey, setShowAnonKey] = useState(false);
  const [showServiceRoleKey, setShowServiceRoleKey] = useState(false);
  const [showSmtpPass, setShowSmtpPass] = useState(false);

  const [form, setForm] = useState<AdminSettingsPayload | null>(null);
  const [computed, setComputed] = useState<ComputedInfo | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not load settings', 'error');
        return;
      }
      setForm(data.settings);
      setComputed(data.computed);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast('Copied to clipboard!', 'success');
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      toast('Copy failed — please select and copy manually.', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not save settings.', 'error');
        return;
      }
      setForm(data.settings);
      setComputed(data.computed);
      toast('Platform setup saved & applied live!', 'success');
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  const handleTestSupabase = async () => {
    setTestingSupabase(true);
    try {
      const res = await fetch('/api/admin/settings/test-supabase', { method: 'POST' });
      const data = await res.json();
      if (Array.isArray(data.checks)) {
        setChecks(data.checks);
        toast(
          data.ok ? 'Supabase Auth configuration looks good!' : 'Some Supabase Auth items need attention.',
          data.ok ? 'success' : 'info'
        );
      }
    } finally {
      setTestingSupabase(false);
    }
  };

  const handleClearSecret = async (target: 'supabaseAnon' | 'supabaseService' | 'smtp') => {
    const message =
      target === 'supabaseAnon'
        ? 'Remove the saved Supabase Anon Key?'
        : target === 'supabaseService'
        ? 'Remove the saved Supabase Service Role Key?'
        : 'Remove the saved SMTP password?';
    if (!confirm(message)) return;
    const payload =
      target === 'supabaseAnon'
        ? { clearSupabaseAnonKey: true }
        : target === 'supabaseService'
        ? { clearSupabaseServiceRoleKey: true }
        : { clearSmtpPassword: true };
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      setForm(data.settings);
      setComputed(data.computed);
      toast('Secret cleared.', 'info');
    }
  };

  if (loading || !form || !computed) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-sky-500" />
      </div>
    );
  }

  const Toggle = ({
    checked,
    onChange,
    label,
    desc,
  }: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
    desc: string;
  }) => (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-dz-border bg-dz-elevated/60 p-3.5">
      <div>
        <p className="text-sm font-bold text-dz-text">{label}</p>
        <p className="text-xs text-dz-muted">{desc}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        aria-pressed={checked}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${
          checked ? 'bg-sky-500' : 'bg-zinc-600/50'
        }`}
      >
        <span
          className={`block h-4.5 w-4.5 h-[18px] w-[18px] rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Status Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Supabase Auth',
            ok: computed.supabaseConfigured,
            value: computed.supabaseConfigured ? 'Connected' : 'Setup Needed',
            sub: `Source: ${computed.supabaseSource === 'admin_panel' ? 'Admin Panel' : computed.supabaseSource === 'env' ? '.env' : 'Not set'}`,
          },
          {
            label: 'User Sign-Ups',
            ok: form.registrationEnabled,
            value: form.registrationEnabled ? 'Open' : 'Paused',
            sub: `${computed.totalUsers} total users`,
          },
          {
            label: 'Merchant Upgrades',
            ok: form.allowMerchants,
            value: form.allowMerchants ? 'Enabled' : 'Paused',
            sub: `${computed.totalStores} hosted stores`,
          },
          {
            label: 'SMTP Email',
            ok: computed.smtpConfigured,
            value: computed.smtpConfigured ? 'Configured' : 'Optional / Off',
            sub: computed.storageMode,
          },
        ].map((item) => (
          <div key={item.label} className="card-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-dz-dim">{item.label}</span>
              {item.ok ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-amber-500" />
              )}
            </div>
            <p className="mt-1.5 text-lg font-extrabold text-dz-text">{item.value}</p>
            <p className="mt-0.5 truncate text-[11px] text-dz-muted">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* Header + Save Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-dz-text">Platform Setup &amp; Integrations</h2>
          <p className="text-xs text-dz-muted">
            Configure Supabase Auth (Google, GitHub, email &amp; OTP), domain URLs, platform rules, announcement banners, and SMTP directly from the website — no code editing required.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary text-xs">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save All Settings
        </button>
      </div>

      {/* 1. Supabase Authentication (Google / GitHub / Email + OTP) */}
      <section className="card-surface space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dz-border pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-dz-border bg-dz-elevated">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-dz-text">
                Supabase Auth — Google, GitHub, Email &amp; OTP
              </h3>
              <p className="text-xs text-dz-muted">
                Connect your Supabase project to enable Google sign-in, GitHub sign-in, email sign-up and email
                verification codes.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary py-1.5 text-xs"
            >
              Supabase Dashboard <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={handleTestSupabase}
              disabled={testingSupabase}
              className="btn-secondary py-1.5 text-xs"
            >
              {testingSupabase ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Verify Setup
            </button>
          </div>
        </div>

        <Toggle
          checked={form.supabaseEnabled}
          onChange={(v) => setForm({ ...form, supabaseEnabled: v })}
          label="Enable Supabase Authentication"
          desc="Master switch for Google, GitHub, email password, email OTP sign-up and verified email changes."
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Supabase Project URL</label>
            <input
              value={form.supabaseUrl}
              onChange={(e) => setForm({ ...form, supabaseUrl: e.target.value })}
              placeholder="https://xxxxxxxxxxxx.supabase.co"
              className="input-field font-mono text-xs"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-dz-muted">
                Anon / Publishable Key{' '}
                {form.hasSupabaseAnonKey && (
                  <span className="font-mono text-emerald-500">({form.supabaseAnonKeyPreview} saved)</span>
                )}
              </label>
              {form.hasSupabaseAnonKey && (
                <button
                  type="button"
                  onClick={() => handleClearSecret('supabaseAnon')}
                  className="text-[11px] font-semibold text-rose-500 hover:underline"
                >
                  Clear saved
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showAnonKey ? 'text' : 'password'}
                value={form.supabaseAnonKey}
                onChange={(e) => setForm({ ...form, supabaseAnonKey: e.target.value })}
                placeholder={form.hasSupabaseAnonKey ? 'Leave blank to keep saved key' : 'sb_publishable_...'}
                className="input-field pr-10 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowAnonKey((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dz-muted hover:text-dz-text"
                aria-label="Toggle key visibility"
              >
                {showAnonKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold text-dz-muted">
              Service Role Key (optional){' '}
              {form.hasSupabaseServiceRoleKey && (
                <span className="font-mono text-emerald-500">({form.supabaseServiceRoleKeyPreview} saved)</span>
              )}
            </label>
            {form.hasSupabaseServiceRoleKey && (
              <button
                type="button"
                onClick={() => handleClearSecret('supabaseService')}
                className="text-[11px] font-semibold text-rose-500 hover:underline"
              >
                Clear saved
              </button>
            )}
          </div>
          <div className="relative">
            <input
              type={showServiceRoleKey ? 'text' : 'password'}
              value={form.supabaseServiceRoleKey}
              onChange={(e) => setForm({ ...form, supabaseServiceRoleKey: e.target.value })}
              placeholder={form.hasSupabaseServiceRoleKey ? 'Leave blank to keep saved key' : 'sb_secret_...'}
              className="input-field pr-10 font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => setShowServiceRoleKey((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dz-muted hover:text-dz-text"
              aria-label="Toggle key visibility"
            >
              {showServiceRoleKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <Toggle
            checked={form.supabaseGoogleEnabled}
            onChange={(v) => setForm({ ...form, supabaseGoogleEnabled: v })}
            label="Google Sign-In"
            desc="Shows a Google button on /login and /register."
          />
          <Toggle
            checked={form.supabaseGitHubEnabled}
            onChange={(v) => setForm({ ...form, supabaseGitHubEnabled: v })}
            label="GitHub Sign-In"
            desc="Shows a GitHub button on /login and /register."
          />
          <Toggle
            checked={form.supabaseEmailPasswordEnabled}
            onChange={(v) => setForm({ ...form, supabaseEmailPasswordEnabled: v })}
            label="Email & Password"
            desc="Lets visitors log in with an email address and password."
          />
          <Toggle
            checked={form.supabaseEmailSignupEnabled}
            onChange={(v) => setForm({ ...form, supabaseEmailSignupEnabled: v })}
            label="Email Sign-Up"
            desc="Allows brand-new accounts to be created with an email address."
          />
          <Toggle
            checked={form.supabaseEmailOtpEnabled}
            onChange={(v) => setForm({ ...form, supabaseEmailOtpEnabled: v })}
            label="Email OTP Verification"
            desc="Sign-up and account email changes require a verification code emailed to the user."
          />
        </div>

        <div className="rounded-xl border border-dz-border bg-dz-elevated/60 p-4 text-[11px] leading-relaxed text-dz-muted">
          <p className="font-bold text-dz-text">One-time Supabase dashboard steps</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-4">
            <li>
              Authentication → URL Configuration: set <b>Site URL</b> to{' '}
              <code className="font-mono text-dz-text">{computed.supabaseSiteUrl}</code> and add the redirect URL below to
              the allow list.
            </li>
            <li>
              Authentication → Providers: enable <b>Google</b> and/or <b>GitHub</b> and paste the OAuth client credentials
              you created with those providers.
            </li>
            <li>
              Authentication → Email Templates: to send numeric OTP codes instead of magic links, disable{' '}
              <b>Magic Link</b> for email (OTP is used automatically once magic links are off).
            </li>
          </ol>
        </div>

        {/* Auto-generated Callback URLs */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-dz-border bg-dz-elevated p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-dz-dim">Supabase Site URL</p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <code className="truncate font-mono text-xs text-dz-text">{computed.supabaseSiteUrl}</code>
              <button
                type="button"
                onClick={() => copyText('site', computed.supabaseSiteUrl)}
                className="btn-secondary shrink-0 px-2.5 py-1 text-[11px]"
              >
                {copiedKey === 'site' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                Copy
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-dz-border bg-dz-elevated p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-dz-dim">Redirect URL Allow List</p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <code className="truncate font-mono text-xs text-dz-text">{computed.supabaseRedirectUri}</code>
              <button
                type="button"
                onClick={() => copyText('redirect', computed.supabaseRedirectUri)}
                className="btn-secondary shrink-0 px-2.5 py-1 text-[11px]"
              >
                {copiedKey === 'redirect' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                Copy
              </button>
            </div>
          </div>
        </div>

        {checks && (
          <div className="space-y-2 rounded-xl border border-dz-border bg-dz-elevated/60 p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-dz-text">Supabase Auth Diagnostic Checks</p>
            {checks.map((c) => (
              <div key={c.label} className="flex items-start gap-2 text-xs">
                {c.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                )}
                <div>
                  <span className="font-bold text-dz-text">{c.label}:</span>{' '}
                  <span className="text-dz-muted">{c.detail}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Domain & General Setup */}
      <section className="card-surface space-y-4 p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-dz-border pb-3">
          <Globe className="h-5 w-5 text-sky-500" />
          <div>
            <h3 className="text-base font-extrabold text-dz-text">Domain &amp; General Setup</h3>
            <p className="text-xs text-dz-muted">
              Update your public domain URL used for OAuth callbacks, store defaults, and site branding.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Platform Name</label>
            <input
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Root Domain</label>
            <input
              value={form.rootDomain}
              onChange={(e) => setForm({ ...form, rootDomain: e.target.value })}
              placeholder="devzard.online"
              className="input-field font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Public App URL (for OAuth)</label>
            <input
              value={form.publicAppUrl}
              onChange={(e) => setForm({ ...form, publicAppUrl: e.target.value })}
              placeholder="https://devzard.online"
              className="input-field font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Default Store Currency</label>
            <input
              value={form.defaultCurrency}
              onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })}
              placeholder="Rs."
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              placeholder="support@devzard.online"
              className="input-field"
            />
          </div>
        </div>

        <Toggle
          checked={form.globalBannerEnabled}
          onChange={(v) => setForm({ ...form, globalBannerEnabled: v })}
          label="Show Global Announcement Banner"
          desc="Displays a subtle announcement message on top of platform pages."
        />
        {form.globalBannerEnabled && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Banner Message</label>
            <input
              value={form.globalBannerText}
              onChange={(e) => setForm({ ...form, globalBannerText: e.target.value })}
              placeholder="New Dijla Fresh Market store template is now live!"
              className="input-field"
            />
          </div>
        )}
      </section>

      {/* 3. Platform Access Controls */}
      <section className="card-surface space-y-4 p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-dz-border pb-3">
          <Sliders className="h-5 w-5 text-sky-500" />
          <div>
            <h3 className="text-base font-extrabold text-dz-text">Access &amp; Platform Controls</h3>
            <p className="text-xs text-dz-muted">Control sign-ups, merchant slot creation, default ads, and maintenance mode.</p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <Toggle
            checked={form.registrationEnabled}
            onChange={(v) => setForm({ ...form, registrationEnabled: v })}
            label="Allow New User Registrations"
            desc="Turn off to temporarily pause public account creation."
          />
          <Toggle
            checked={form.allowMerchants}
            onChange={(v) => setForm({ ...form, allowMerchants: v })}
            label="Allow Merchant Upgrades"
            desc="Lets logged-in users unlock a free store slot from /account."
          />
          <Toggle
            checked={form.defaultAdsOnNewStores}
            onChange={(v) => setForm({ ...form, defaultAdsOnNewStores: v })}
            label="Enable Devzard Ads on New Stores"
            desc="Automatically turns on sponsored ad placements for newly created shops."
          />
          <Toggle
            checked={form.maintenanceMode}
            onChange={(v) => setForm({ ...form, maintenanceMode: v })}
            label="Maintenance Mode Flag"
            desc="Marks the platform as undergoing maintenance (admins always have access)."
          />
        </div>
        {form.maintenanceMode && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Maintenance Message</label>
            <input
              value={form.maintenanceMessage}
              onChange={(e) => setForm({ ...form, maintenanceMessage: e.target.value })}
              className="input-field"
            />
          </div>
        )}
      </section>

      {/* 4. Optional SMTP Email Setup */}
      <section className="card-surface space-y-4 p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-dz-border pb-3">
          <Mail className="h-5 w-5 text-sky-500" />
          <div>
            <h3 className="text-base font-extrabold text-dz-text">SMTP Email Setup (Optional)</h3>
            <p className="text-xs text-dz-muted">
              Save mail server credentials (Gmail App Password, Brevo, Resend SMTP, etc.) for transactional notifications.
            </p>
          </div>
        </div>

        <Toggle
          checked={form.smtpEnabled}
          onChange={(v) => setForm({ ...form, smtpEnabled: v })}
          label="Enable SMTP Configuration"
          desc="Marks custom outbound SMTP as enabled in platform settings."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">SMTP Host</label>
            <input
              value={form.smtpHost}
              onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
              placeholder="smtp.gmail.com"
              className="input-field font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">SMTP Port</label>
            <input
              type="number"
              value={form.smtpPort}
              onChange={(e) => setForm({ ...form, smtpPort: Number(e.target.value) || 587 })}
              className="input-field font-mono text-xs"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-dz-text">
              <input
                type="checkbox"
                checked={form.smtpSecure}
                onChange={(e) => setForm({ ...form, smtpSecure: e.target.checked })}
                className="accent-sky-500"
              />
              Use SSL / TLS (Port 465)
            </label>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">SMTP Username</label>
            <input
              value={form.smtpUser}
              onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
              className="input-field font-mono text-xs"
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-dz-muted">
                SMTP Password{' '}
                {form.hasSmtpPassword && (
                  <span className="font-mono text-emerald-500">({form.smtpPasswordPreview})</span>
                )}
              </label>
              {form.hasSmtpPassword && (
                <button
                  type="button"
                  onClick={() => handleClearSecret('smtp')}
                  className="text-[11px] font-semibold text-rose-500 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showSmtpPass ? 'text' : 'password'}
                value={form.smtpPassword}
                onChange={(e) => setForm({ ...form, smtpPassword: e.target.value })}
                placeholder={form.hasSmtpPassword ? 'Leave blank to keep saved' : 'App password'}
                className="input-field pr-10 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowSmtpPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dz-muted hover:text-dz-text"
              >
                {showSmtpPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">From Email</label>
            <input
              type="email"
              value={form.smtpFromEmail}
              onChange={(e) => setForm({ ...form, smtpFromEmail: e.target.value })}
              placeholder="noreply@devzard.online"
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* 5. Environment & Storage Info */}
      <section className="card-surface flex flex-wrap items-center justify-between gap-4 p-5 text-xs">
        <div className="flex items-center gap-3">
          <Database className="h-5 w-5 text-sky-500" />
          <div>
            <p className="font-extrabold text-dz-text">Runtime &amp; Storage Diagnostics</p>
            <p className="text-dz-muted">
              Node {computed.nodeVersion} · {computed.storageMode} · {computed.activeTemplates}/{computed.totalTemplates} templates visible
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-emerald-500 font-bold">
          <ShieldCheck className="h-4 w-4" /> Secrets masked on all API reads
        </div>
      </section>

      {/* Sticky-feeling bottom save button */}
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Platform Setup
        </button>
      </div>
    </form>
  );
}
