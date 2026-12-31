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
  Cloud,
  KeyRound,
  Plus,
} from 'lucide-react';
import { useToast } from '@/components/ToastProvider';
import { OAUTH_PROVIDER_PRESETS } from '@/lib/oauth-presets';

interface OAuthProviderPayload {
  id: string;
  label: string;
  kind: string;
  enabled: boolean;
  clientId: string;
  clientSecret: string;
  hasClientSecret?: boolean;
  clientSecretPreview?: string;
  authorizeUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  secondaryEmailUrl: string;
  scopes: string;
  pkce: boolean;
  idField: string;
  emailField: string;
  nameField: string;
  avatarField: string;
  color: string;
}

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
  oauthProviders: OAuthProviderPayload[];
  cloudflareEnabled: boolean;
  cloudflareApiToken: string;
  hasCloudflareApiToken?: boolean;
  cloudflareApiTokenPreview?: string;
  cloudflareAccountId: string;
  cloudflareZoneId: string;
  cloudflareZoneName: string;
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
  resendEnabled: boolean;
  resendApiKey: string;
  hasResendApiKey?: boolean;
  resendApiKeyPreview?: string;
  resendFromEmail: string;
  resendFromName: string;
}

interface ComputedInfo {
  supabaseConfigured: boolean;
  supabaseRedirectUri: string;
  supabaseSiteUrl: string;
  supabaseSource: string;
  googleProviderEnabled: boolean;
  githubProviderEnabled: boolean;
  smtpConfigured: boolean;
  resendConfigured: boolean;
  cloudflareConfigured: boolean;
  cloudflareZoneName: string;
  oauthConfiguredCount: number;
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
  const [showResendKey, setShowResendKey] = useState(false);
  const [testingResend, setTestingResend] = useState(false);
  const [resendTestResult, setResendTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [showCloudflareToken, setShowCloudflareToken] = useState(false);
  const [testingCloudflare, setTestingCloudflare] = useState(false);
  const [cloudflareChecks, setCloudflareChecks] = useState<DiagnosticCheck[] | null>(null);
  const [cloudflareZones, setCloudflareZones] = useState<{ id: string; name: string }[]>([]);
  const [verifyingAll, setVerifyingAll] = useState(false);
  const [verifyAllResult, setVerifyAllResult] = useState<{
    ok: boolean;
    groups: string[];
    checks: Array<DiagnosticCheck & { group: string }>;
  } | null>(null);
  const [dnsRecords, setDnsRecords] = useState<
    Array<{ id: string; type: string; name: string; content: string; proxied: boolean }>
  >([]);
  const [dnsBusy, setDnsBusy] = useState(false);
  const [dnsProvisionSub, setDnsProvisionSub] = useState("");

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

  const handleClearSecret = async (target: 'supabaseAnon' | 'supabaseService' | 'smtp' | 'cloudflare' | 'resend') => {
    const message =
      target === 'supabaseAnon'
        ? 'Remove the saved Supabase Anon Key?'
        : target === 'supabaseService'
        ? 'Remove the saved Supabase Service Role Key?'
        : target === 'smtp'
        ? 'Remove the saved SMTP password?'
        : target === 'resend'
        ? 'Remove the saved Resend API Key?'
        : 'Remove the saved Cloudflare API Token?';
    if (!confirm(message)) return;
    const payload =
      target === 'supabaseAnon'
        ? { clearSupabaseAnonKey: true }
        : target === 'supabaseService'
        ? { clearSupabaseServiceRoleKey: true }
        : target === 'smtp'
        ? { clearSmtpPassword: true }
        : target === 'resend'
        ? { clearResendApiKey: true }
        : { clearCloudflareApiToken: true };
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

  const handleClearOAuthSecret = async (providerId: string) => {
    if (!form) return;
    if (!confirm('Remove the saved Client Secret for this provider?')) return;
    const payload = {
      oauthProviders: (form.oauthProviders || []).map((p) =>
        p.id === providerId ? { ...p, clientSecret: '' } : p
      ),
    };
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      setForm(data.settings);
      setComputed(data.computed);
      toast('Provider secret cleared.', 'info');
    }
  };

  const handleTestCloudflare = async () => {
    setTestingCloudflare(true);
    setCloudflareChecks(null);
    setCloudflareZones([]);
    try {
      const res = await fetch('/api/admin/settings/test-cloudflare', { method: 'POST' });
      const data = await res.json();
      if (Array.isArray(data.checks)) {
        setCloudflareChecks(data.checks);
        if (Array.isArray(data.zones)) setCloudflareZones(data.zones);
        toast(
          data.ok ? 'Cloudflare connection looks good!' : 'Cloudflare needs attention — see checks.',
          data.ok ? 'success' : 'info'
        );
      } else {
        toast(data.error || 'Cloudflare test failed.', 'error');
      }
    } finally {
      setTestingCloudflare(false);
    }
  };

  const handleTestResend = async () => {
    if (!form) return;
    setTestingResend(true);
    setResendTestResult(null);
    try {
      const res = await fetch('/api/admin/settings/test-resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: form.supportEmail || form.resendFromEmail }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setResendTestResult({ ok: true, message: data.message || 'Test email sent!' });
        toast(data.message || 'Resend test email sent!', 'success');
      } else {
        setResendTestResult({ ok: false, message: data.error || 'Resend test failed.' });
        toast(data.error || 'Resend test failed.', 'error');
      }
    } finally {
      setTestingResend(false);
    }
  };

  const handleVerifyAll = async () => {
    setVerifyingAll(true);
    setVerifyAllResult(null);
    try {
      const res = await fetch('/api/admin/settings/verify-all', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setVerifyAllResult(data);
        toast(
          data.ok ? 'All platform checks passed!' : 'Some platform checks need attention.',
          data.ok ? 'success' : 'info'
        );
      } else {
        toast(data.error || 'Verification failed.', 'error');
      }
    } finally {
      setVerifyingAll(false);
    }
  };

  const handleCloudflareDns = async (action: 'list' | 'upsert', payload?: Record<string, unknown>) => {
    if (!form) return;
    setDnsBusy(true);
    try {
      const res = await fetch('/api/admin/cloudflare/dns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          zoneId: form.cloudflareZoneId,
          ...payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Cloudflare DNS action failed.', 'error');
        return;
      }
      if (action === 'list') {
        setDnsRecords(data.records || []);
      } else {
        toast('DNS record saved on Cloudflare.', 'success');
        await handleCloudflareDns('list');
      }
    } finally {
      setDnsBusy(false);
    }
  };

  const handleProvisionStoreDns = async () => {
    if (!form || !dnsProvisionSub.trim()) return;
    setDnsBusy(true);
    try {
      const res = await fetch('/api/admin/cloudflare/dns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'provision',
          zoneId: form.cloudflareZoneId,
          zoneName: form.cloudflareZoneName,
          subdomain: dnsProvisionSub.trim().toLowerCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not provision DNS record.', 'error');
        return;
      }
      toast(data.message || 'Store DNS provisioned!', 'success');
      setDnsProvisionSub('');
      await handleCloudflareDns('list');
    } finally {
      setDnsBusy(false);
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
            label: 'OAuth Providers',
            ok: computed.oauthConfiguredCount > 0,
            value: `${computed.oauthConfiguredCount} configured`,
            sub: 'Google, GitHub, Apple, OIDC & more',
          },
          {
            label: 'Cloudflare',
            ok: computed.cloudflareConfigured,
            value: computed.cloudflareConfigured ? 'Connected' : 'Optional / Off',
            sub: computed.cloudflareZoneName
              ? `Zone: ${computed.cloudflareZoneName}`
              : 'Manage DNS & subdomains',
          },
          {
            label: 'User Sign-Ups',
            ok: form.registrationEnabled,
            value: form.registrationEnabled ? 'Open' : 'Paused',
            sub: `${computed.totalUsers} total users · ${computed.totalStores} stores`,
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
          {
            label: 'Resend Email',
            ok: computed.resendConfigured,
            value: computed.resendConfigured ? 'Connected' : 'Setup Needed',
            sub: computed.resendConfigured ? 'Transactional mail ready' : 'Recommended provider',
          },
          {
            label: 'Templates',
            ok: computed.activeTemplates > 0,
            value: `${computed.activeTemplates} active`,
            sub: `${computed.totalTemplates} total`,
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
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleVerifyAll}
            disabled={verifyingAll}
            className="btn-secondary text-xs"
          >
            {verifyingAll ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            Run All Verification Tests
          </button>
          <button type="submit" disabled={saving} className="btn-primary text-xs">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save All Settings
          </button>
        </div>
      </div>

      {verifyAllResult && (
        <div className="card-surface space-y-3 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-dz-text">Full Platform Verification</h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                verifyAllResult.ok
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'bg-amber-500/15 text-amber-500'
              }`}
            >
              {verifyAllResult.ok ? 'All Passed' : 'Issues Found'}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {verifyAllResult.checks.map((c, i) => (
              <div key={i} className="flex items-start gap-2 rounded-lg border border-dz-border bg-dz-elevated/50 p-2.5 text-xs">
                {c.ok ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                )}
                <div>
                  <span className="font-bold text-dz-text">{c.label}</span>
                  <span className="ml-1 text-[10px] uppercase tracking-wide text-dz-dim">({c.group})</span>
                  <p className="mt-0.5 text-dz-muted">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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

      {/* 1b. OAuth 2.0 / OIDC Providers */}
      <section className="card-surface space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dz-border pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-dz-border bg-dz-elevated">
              <KeyRound className="h-5 w-5 text-sky-500" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-dz-text">
                OAuth 2.0 / OIDC Sign-In Providers
              </h3>
              <p className="text-xs text-dz-muted">
                Enable Google, GitHub, Apple, Microsoft, Discord, Slack, GitLab, Bitbucket, Facebook, Twitter,
                or any open-source identity provider (Keycloak, Authentik, Zitadel, custom OIDC). Fill in the
                OAuth app credentials from each provider and they appear on the login &amp; register pages.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-dz-border bg-dz-elevated px-2.5 py-1 text-[11px] font-bold text-dz-muted">
            {computed.oauthConfiguredCount} provider(s) configured
          </span>
        </div>

        <div className="space-y-3">
          {form.oauthProviders.map((p) => {
            const isPreset = OAUTH_PROVIDER_PRESETS.some((preset) => preset.id === p.id);
            return (
              <div
                key={p.id}
                className="rounded-xl border border-dz-border bg-dz-elevated/40 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold uppercase"
                      style={{ backgroundColor: `${p.color}22`, color: p.color }}
                    >
                      {p.label.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-dz-text">{p.label}</p>
                      <p className="text-[11px] text-dz-muted">
                        {p.id} · {p.kind === 'oidc' ? 'OIDC / custom' : 'Standard OAuth2'}
                        {computed.supabaseConfigured && (p.id === 'google' || p.id === 'github')
                          ? ' · falls back to Supabase when no Client ID'
                          : ''}
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={p.enabled}
                    onChange={(v) =>
                      setForm({
                        ...form,
                        oauthProviders: form.oauthProviders.map((x) =>
                          x.id === p.id ? { ...x, enabled: v } : x
                        ),
                      })
                    }
                    label=""
                    desc=""
                  />
                </div>

                {p.enabled && (
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-dz-muted">
                          Client ID
                        </label>
                        <input
                          value={p.clientId}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              oauthProviders: form.oauthProviders.map((x) =>
                                x.id === p.id ? { ...x, clientId: e.target.value } : x
                              ),
                            })
                          }
                          placeholder="e.g. 1234567890-abc.apps.googleusercontent.com"
                          className="input-field font-mono text-xs"
                        />
                      </div>
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-dz-muted">
                            Client Secret
                            {p.hasClientSecret && (
                              <span className="font-mono text-emerald-500">
                                {' '}({p.clientSecretPreview} saved)
                              </span>
                            )}
                          </label>
                          {p.hasClientSecret && (
                            <button
                              type="button"
                              onClick={() =>
                                handleClearOAuthSecret(p.id)
                              }
                              className="text-[10px] font-semibold text-rose-500 hover:underline"
                            >
                              Clear saved
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <input
                            type={showCloudflareToken ? 'text' : 'password'}
                            value={p.clientSecret}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                oauthProviders: form.oauthProviders.map((x) =>
                                  x.id === p.id ? { ...x, clientSecret: e.target.value } : x
                                ),
                              })
                            }
                            placeholder={p.hasClientSecret ? 'Leave blank to keep saved' : 'Client secret'}
                            className="input-field pr-9 font-mono text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => setShowCloudflareToken((s) => !s)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-dz-muted hover:text-dz-text"
                            aria-label="Toggle secret visibility"
                          >
                            {showCloudflareToken ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-dz-muted">Scopes</label>
                        <input
                          value={p.scopes}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              oauthProviders: form.oauthProviders.map((x) =>
                                x.id === p.id ? { ...x, scopes: e.target.value } : x
                              ),
                            })
                          }
                          placeholder="openid email profile"
                          className="input-field font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      {p.kind === 'oidc' || !isPreset ? (
                        <>
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-dz-muted">
                              Authorize URL
                            </label>
                            <input
                              value={p.authorizeUrl}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  oauthProviders: form.oauthProviders.map((x) =>
                                    x.id === p.id ? { ...x, authorizeUrl: e.target.value } : x
                                  ),
                                })
                              }
                              placeholder="https://idp.example.com/oauth2/authorize"
                              className="input-field font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-dz-muted">
                              Token URL
                            </label>
                            <input
                              value={p.tokenUrl}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  oauthProviders: form.oauthProviders.map((x) =>
                                    x.id === p.id ? { ...x, tokenUrl: e.target.value } : x
                                  ),
                                })
                              }
                              placeholder="https://idp.example.com/oauth2/token"
                              className="input-field font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-dz-muted">
                              UserInfo URL (optional — uses id_token if blank)
                            </label>
                            <input
                              value={p.userInfoUrl}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  oauthProviders: form.oauthProviders.map((x) =>
                                    x.id === p.id ? { ...x, userInfoUrl: e.target.value } : x
                                  ),
                                })
                              }
                              placeholder="https://idp.example.com/userinfo"
                              className="input-field font-mono text-xs"
                            />
                          </div>
                        </>
                      ) : (
                        <div className="rounded-lg border border-dz-border bg-dz-bg/40 p-2.5 text-[11px] text-dz-muted">
                          <p className="font-bold text-dz-text">Endpoints (auto)</p>
                          <p className="mt-1 font-mono">{p.authorizeUrl}</p>
                          <p className="mt-1 font-mono">{p.tokenUrl}</p>
                        </div>
                      )}
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-dz-text">
                        <input
                          type="checkbox"
                          checked={p.pkce}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              oauthProviders: form.oauthProviders.map((x) =>
                                x.id === p.id ? { ...x, pkce: e.target.checked } : x
                              ),
                            })
                          }
                          className="accent-sky-500"
                        />
                        Use PKCE (recommended)
                      </label>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-dz-border bg-dz-elevated/60 p-4 text-[11px] leading-relaxed text-dz-muted">
          <p className="font-bold text-dz-text">How to add provider credentials</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-4">
            <li>
              Create an OAuth app in the provider's developer console and set the <b>redirect URI</b> to{' '}
              <code className="font-mono text-dz-text">{computed.supabaseRedirectUri}</code>.
            </li>
            <li>Copy the <b>Client ID</b> and <b>Client Secret</b> into the fields above and enable the toggle.</li>
            <li>
              For OIDC / open-source IdPs (Keycloak, Authentik, Zitadel), also fill in the Authorize, Token and
              (optional) UserInfo URLs.
            </li>
            <li>Click <b>Save All Settings</b> — the button appears on /login and /register instantly.</li>
          </ol>
        </div>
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

      {/* 4a. Resend Email (recommended) */}
      <section className="card-surface space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dz-border pb-3">
          <div className="flex items-center gap-2.5">
            <Mail className="h-5 w-5 text-emerald-500" />
            <div>
              <h3 className="text-base font-extrabold text-dz-text">
                Resend Email <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Recommended</span>
              </h3>
              <p className="text-xs text-dz-muted">
                Modern transactional email via Resend's API — simpler than SMTP. Just an API key + from address.
                Create a key at{' '}
                <a
                  href="https://resend.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sky-500 hover:underline"
                >
                  resend.com/api-keys
                </a>
                .
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleTestResend}
            disabled={testingResend}
            className="btn-secondary py-1.5 text-xs"
          >
            {testingResend ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Send Test Email
          </button>
        </div>

        {resendTestResult && (
          <div
            className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
              resendTestResult.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-500'
            }`}
          >
            {resendTestResult.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
            <span>{resendTestResult.message}</span>
          </div>
        )}

        <Toggle
          checked={form.resendEnabled}
          onChange={(v) => setForm({ ...form, resendEnabled: v })}
          label="Enable Resend Email"
          desc="Use Resend as the transactional email provider for order notifications, verification emails, and alerts."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-dz-muted">
                Resend API Key
                {form.hasResendApiKey && (
                  <span className="font-mono text-emerald-500"> {`(${form.resendApiKeyPreview} saved)`}</span>
                )}
              </label>
              {form.hasResendApiKey && (
                <button
                  type="button"
                  onClick={() => handleClearSecret('resend')}
                  className="text-[11px] font-semibold text-rose-500 hover:underline"
                >
                  Clear saved
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showResendKey ? 'text' : 'password'}
                value={form.resendApiKey}
                onChange={(e) => setForm({ ...form, resendApiKey: e.target.value })}
                placeholder={form.hasResendApiKey ? 'Leave blank to keep saved key' : 're_xxxxxxxx'}
                className="input-field pr-10 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowResendKey((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dz-muted hover:text-dz-text"
                aria-label="Toggle key visibility"
              >
                {showResendKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">From Email</label>
            <input
              type="email"
              value={form.resendFromEmail}
              onChange={(e) => setForm({ ...form, resendFromEmail: e.target.value })}
              placeholder="noreply@devzard.online"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">From Name</label>
            <input
              value={form.resendFromName}
              onChange={(e) => setForm({ ...form, resendFromName: e.target.value })}
              placeholder="Devzard"
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* 4b. Cloudflare DNS & Subdomains */}
      <section className="card-surface space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dz-border pb-3">
          <div className="flex items-center gap-2.5">
            <Cloud className="h-5 w-5 text-sky-500" />
            <div>
              <h3 className="text-base font-extrabold text-dz-text">
                Cloudflare DNS &amp; Subdomain Management
              </h3>
              <p className="text-xs text-dz-muted">
                Grant Devzard a Cloudflare API token to verify the zone, list DNS records, and auto-create the
                wildcard / per-store subdomain records that power multi-tenant storefronts.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="https://dash.cloudflare.com/profile/api-tokens"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary py-1.5 text-xs"
            >
              Cloudflare Tokens <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={handleTestCloudflare}
              disabled={testingCloudflare}
              className="btn-secondary py-1.5 text-xs"
            >
              {testingCloudflare ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Verify Connection
            </button>
          </div>
        </div>

        <Toggle
          checked={form.cloudflareEnabled}
          onChange={(v) => setForm({ ...form, cloudflareEnabled: v })}
          label="Enable Cloudflare Integration"
          desc="Allows Devzard to read zones and manage DNS/subdomain records via the Cloudflare API."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-dz-muted">
                Cloudflare API Token
                {form.hasCloudflareApiToken && (
                  <span className="font-mono text-emerald-500">
                    {' '}({form.cloudflareApiTokenPreview} saved)
                  </span>
                )}
              </label>
              {form.hasCloudflareApiToken && (
                <button
                  type="button"
                  onClick={() => handleClearSecret('cloudflare')}
                  className="text-[11px] font-semibold text-rose-500 hover:underline"
                >
                  Clear saved
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showCloudflareToken ? 'text' : 'password'}
                value={form.cloudflareApiToken}
                onChange={(e) => setForm({ ...form, cloudflareApiToken: e.target.value })}
                placeholder={form.hasCloudflareApiToken ? 'Leave blank to keep saved token' : 'Cloudflare API token'}
                className="input-field pr-10 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowCloudflareToken((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dz-muted hover:text-dz-text"
                aria-label="Toggle token visibility"
              >
                {showCloudflareToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Account ID</label>
            <input
              value={form.cloudflareAccountId}
              onChange={(e) => setForm({ ...form, cloudflareAccountId: e.target.value })}
              placeholder="optional"
              className="input-field font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Zone ID</label>
            <input
              value={form.cloudflareZoneId}
              onChange={(e) => setForm({ ...form, cloudflareZoneId: e.target.value })}
              placeholder="auto after verify"
              className="input-field font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Zone Name</label>
            <input
              value={form.cloudflareZoneName}
              onChange={(e) => setForm({ ...form, cloudflareZoneName: e.target.value })}
              placeholder="devzard.online"
              className="input-field font-mono text-xs"
            />
          </div>
        </div>

        {cloudflareZones.length > 0 && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-dz-muted">Select Zone</label>
            <select
              value={form.cloudflareZoneId}
              onChange={(e) => {
                const zone = cloudflareZones.find((z) => z.id === e.target.value);
                setForm({
                  ...form,
                  cloudflareZoneId: e.target.value,
                  cloudflareZoneName: zone?.name || form.cloudflareZoneName,
                });
              }}
              className="input-field font-mono text-xs"
            >
              <option value="">— pick a zone —</option>
              {cloudflareZones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {cloudflareChecks && (
          <div className="space-y-2 rounded-xl border border-dz-border bg-dz-elevated/60 p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-dz-text">
              Cloudflare Diagnostic Checks
            </p>
            {cloudflareChecks.map((c) => (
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

        {form.cloudflareEnabled && form.cloudflareZoneId && (
          <div className="space-y-3 rounded-xl border border-dz-border bg-dz-elevated/40 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-dz-text">
                DNS Records · {form.cloudflareZoneName || form.cloudflareZoneId}
              </p>
              <button
                type="button"
                onClick={() => void handleCloudflareDns('list')}
                disabled={dnsBusy}
                className="btn-secondary py-1 text-[11px]"
              >
                {dnsBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                Refresh
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  void handleCloudflareDns('upsert', {
                    name: `*.${form.rootDomain || 'devzard.online'}`,
                    type: 'CNAME',
                    content: '',
                    proxied: true,
                  })
                }
                disabled={dnsBusy}
                className="btn-secondary py-2 text-[11px]"
              >
                <Plus className="h-3.5 w-3.5" /> Create wildcard subdomain
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleCloudflareDns('upsert', {
                    name: `app.${form.rootDomain || 'devzard.online'}`,
                    type: 'CNAME',
                    content: '',
                    proxied: true,
                  })
                }
                disabled={dnsBusy}
                className="btn-secondary py-2 text-[11px]"
              >
                <Plus className="h-3.5 w-3.5" /> Create app subdomain
              </button>
              <div className="flex flex-col gap-1.5 sm:flex-row">
                <input
                  type="text"
                  value={dnsProvisionSub}
                  onChange={(e) => setDnsProvisionSub(e.target.value)}
                  placeholder="store-subdomain (e.g. hadi)"
                  className="input-field text-xs"
                />
                <button
                  type="button"
                  onClick={handleProvisionStoreDns}
                  disabled={dnsBusy || !dnsProvisionSub.trim()}
                  className="btn-primary shrink-0 py-2 text-[11px]"
                >
                  {dnsBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Provision Store DNS
                </button>
              </div>
            </div>

            {dnsRecords.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead className="font-bold uppercase text-dz-muted">
                    <tr>
                      <th className="py-1.5">Name</th>
                      <th className="py-1.5">Type</th>
                      <th className="py-1.5">Content</th>
                      <th className="py-1.5">Proxy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dnsRecords.map((r) => (
                      <tr key={r.id} className="border-t border-dz-border">
                        <td className="py-1.5 font-mono text-dz-text">{r.name}</td>
                        <td className="py-1.5 text-dz-muted">{r.type}</td>
                        <td className="py-1.5 font-mono text-dz-muted">{r.content}</td>
                        <td className="py-1.5">
                          {r.proxied ? (
                            <span className="text-emerald-500">Proxied</span>
                          ) : (
                            <span className="text-dz-dim">DNS only</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-[11px] text-dz-muted">
                No DNS records loaded. Click Refresh to list records for this zone.
              </p>
            )}
          </div>
        )}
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
