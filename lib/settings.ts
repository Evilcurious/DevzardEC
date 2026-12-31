import type { PlatformSettings } from './types';
import { APP_URL, ROOT_DOMAIN } from './constants';
import { readDb } from './db';
import { buildDefaultProviders } from './oauth-presets';

export function getDefaultSettings(): PlatformSettings {
  return {
    siteName: 'Devzard',
    rootDomain: ROOT_DOMAIN || 'devzard.online',
    publicAppUrl: process.env.NEXT_PUBLIC_APP_URL || APP_URL || 'http://localhost:3000',
    defaultCurrency: 'Rs.',
    supportEmail: process.env.ADMIN_EMAIL || 'admin@devzard.online',
    registrationEnabled: true,
    allowMerchants: true,
    defaultAdsOnNewStores: true,
    maintenanceMode: false,
    maintenanceMessage: 'Devzard is undergoing scheduled maintenance. Please check back shortly.',
    globalBannerEnabled: false,
    globalBannerText: '',
    // Supabase Auth (Google / GitHub / Email + OTP).
    // Auto-enabled when Supabase env vars are present (e.g. on Vercel); the
    // admin panel flag can still force it off.
    supabaseEnabled: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    supabaseGoogleEnabled: true,
    supabaseGitHubEnabled: true,
    supabaseEmailPasswordEnabled: true,
    supabaseEmailSignupEnabled: true,
    supabaseEmailOtpEnabled: true,
    // Generic OAuth 2.0 / OIDC providers (managed in Admin Panel).
    oauthProviders: buildDefaultProviders(),
    // Cloudflare DNS / subdomain management.
    cloudflareEnabled: false,
    cloudflareApiToken: process.env.CLOUDFLARE_API_TOKEN || '',
    cloudflareAccountId: process.env.CLOUDFLARE_ACCOUNT_ID || '',
    cloudflareZoneId: process.env.CLOUDFLARE_ZONE_ID || '',
    cloudflareZoneName: process.env.CLOUDFLARE_ZONE_NAME || '',
    smtpEnabled: false,
    smtpHost: process.env.SMTP_HOST || '',
    smtpPort: Number(process.env.SMTP_PORT) || 587,
    smtpSecure: process.env.SMTP_SECURE === 'true',
    smtpUser: process.env.SMTP_USER || '',
    smtpPassword: process.env.SMTP_PASSWORD || '',
    smtpFromEmail: process.env.SMTP_FROM_EMAIL || '',
    smtpFromName: process.env.SMTP_FROM_NAME || 'Devzard',
    // Resend Email (preferred modern transactional provider)
    resendEnabled: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL),
    resendApiKey: process.env.RESEND_API_KEY || '',
    resendFromEmail: process.env.RESEND_FROM_EMAIL || '',
    resendFromName: process.env.RESEND_FROM_NAME || 'Devzard',
  };
}

/**
 * Returns effective platform settings merged from DB (set via Admin Panel)
 * with environment variable fallbacks. Async because the DB layer reads from
 * Supabase Postgres on serverless deployments.
 */
export async function getEffectiveSettings(): Promise<PlatformSettings> {
  const defaults = getDefaultSettings();
  try {
    const db = await readDb();
    const s = db.settings;
    if (!s) return defaults;
    return {
      ...defaults,
      ...s,
      supabaseUrl: (s.supabaseUrl || defaults.supabaseUrl || '').trim().replace(/\/+$/, ''),
      supabaseAnonKey: (s.supabaseAnonKey || defaults.supabaseAnonKey || '').trim(),
      supabaseServiceRoleKey:
        (s.supabaseServiceRoleKey || defaults.supabaseServiceRoleKey || '').trim(),
      smtpPassword: s.smtpPassword || defaults.smtpPassword || '',
    };
  } catch {
    return defaults;
  }
}

export async function getPublicPlatformConfig() {
  const s = await getEffectiveSettings();
  const url = (s.supabaseUrl || process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (s.supabaseAnonKey || process.env.SUPABASE_ANON_KEY || '').trim();
  const configured = Boolean(s.supabaseEnabled && url && anonKey);
  const baseUrl = (s.publicAppUrl || 'http://localhost:3000').replace(/\/+$/, '');

  return {
    siteName: s.siteName || 'Devzard',
    rootDomain: s.rootDomain || ROOT_DOMAIN || 'devzard.online',
    defaultCurrency: s.defaultCurrency || 'Rs.',
    registrationEnabled: Boolean(s.registrationEnabled),
    allowMerchants: Boolean(s.allowMerchants),
    maintenanceMode: Boolean(s.maintenanceMode),
    maintenanceMessage: s.maintenanceMessage || '',
    globalBannerEnabled: Boolean(s.globalBannerEnabled && s.globalBannerText.trim()),
    globalBannerText: s.globalBannerText || '',
    cloudflareConfigured: Boolean(s.cloudflareEnabled && s.cloudflareApiToken),
    authProviders: {
      configured,
      google: configured && Boolean(s.supabaseGoogleEnabled),
      github: configured && Boolean(s.supabaseGitHubEnabled),
      // Email + password is always available: when Supabase is configured it
      // routes through Supabase Auth (respecting the admin toggle), and when
      // Supabase is NOT configured it falls back to local password accounts
      // (the seeded admin/merchant accounts and locally-created users), so the
      // platform is always bootstrappable without any external auth set up.
      emailPassword: configured ? Boolean(s.supabaseEmailPasswordEnabled) : true,
      emailOtp: configured && Boolean(s.supabaseEmailOtpEnabled),
      signup: configured && Boolean(s.supabaseEmailSignupEnabled && s.registrationEnabled),
      redirectUri: `${baseUrl}/api/auth/callback`,
    },
  };
}

function maskSecret(value: string): string {
  if (!value) return '';
  if (value.length <= 4) return '••••';
  return `••••${value.slice(-4)}`;
}

export async function getAdminSettingsView() {
  const s = await getEffectiveSettings();
  const db = await readDb();
  const baseUrl = (s.publicAppUrl || 'http://localhost:3000').replace(/\/+$/, '');
  const supabaseConfigured = Boolean(s.supabaseEnabled && s.supabaseUrl && s.supabaseAnonKey);

  return {
    settings: {
      ...s,
      // Never return plaintext secrets back to the client
      supabaseAnonKey: '',
      supabaseServiceRoleKey: '',
      smtpPassword: '',
      // Mask OAuth provider client secrets before sending to the client.
      oauthProviders: (s.oauthProviders || []).map((p) => ({
        ...p,
        clientSecret: '',
        hasClientSecret: Boolean(p.clientSecret),
        clientSecretPreview: p.clientSecret ? maskSecret(p.clientSecret) : '',
      })),
      cloudflareApiToken: '',
      hasCloudflareApiToken: Boolean(s.cloudflareApiToken),
      cloudflareApiTokenPreview: maskSecret(s.cloudflareApiToken),
      hasSupabaseAnonKey: Boolean(s.supabaseAnonKey),
      supabaseAnonKeyPreview: maskSecret(s.supabaseAnonKey),
      hasSupabaseServiceRoleKey: Boolean(s.supabaseServiceRoleKey),
      supabaseServiceRoleKeyPreview: maskSecret(s.supabaseServiceRoleKey),
      hasSmtpPassword: Boolean(s.smtpPassword),
      smtpPasswordPreview: s.smtpPassword ? `••••${s.smtpPassword.slice(-4)}` : '',
      // Resend — mask the API key
      resendApiKey: '',
      hasResendApiKey: Boolean(s.resendApiKey),
      resendApiKeyPreview: maskSecret(s.resendApiKey),
    },
    computed: {
      supabaseConfigured,
      supabaseSource: db.settings?.supabaseUrl
        ? 'admin_panel'
        : process.env.SUPABASE_URL
        ? 'env'
        : 'none',
      supabaseRedirectUri: `${baseUrl}/api/auth/callback`,
      supabaseSiteUrl: baseUrl,
      googleProviderEnabled: Boolean(s.supabaseGoogleEnabled),
      githubProviderEnabled: Boolean(s.supabaseGitHubEnabled),
      smtpConfigured: Boolean(s.smtpEnabled && s.smtpHost && s.smtpUser && s.smtpPassword),
      resendConfigured: Boolean(s.resendEnabled && s.resendApiKey && s.resendFromEmail),
      cloudflareConfigured: Boolean(s.cloudflareEnabled && s.cloudflareApiToken),
      cloudflareZoneName: s.cloudflareZoneName || '',
      oauthConfiguredCount: (s.oauthProviders || []).filter(
        (p) => p.enabled && p.clientId && p.authorizeUrl && p.tokenUrl
      ).length,
      totalUsers: db.users.length,
      totalStores: db.stores.length,
      totalTemplates: db.templates.length,
      activeTemplates: db.templates.filter((t) => !t.isHidden).length,
      nodeVersion: process.version,
      storageMode:
        Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
          ? 'Supabase Postgres (JSON state + uploads) + Supabase Auth'
          : 'Local JSON DB (./data/devzard.json) + Supabase Auth',
    },
  };
}
