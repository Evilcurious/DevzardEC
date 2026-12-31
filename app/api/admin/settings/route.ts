import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { getAdminSettingsView, getEffectiveSettings } from '@/lib/settings';
import { isValidEmail } from '@/lib/security';
import { OAUTH_PROVIDER_PRESETS, getPreset, resolveProvider } from '@/lib/oauth-presets';
import type { OAuthProviderConfig } from '@/lib/types';

export const dynamic = 'force-dynamic';

/**
 * Normalize the submitted OAuth provider list: merge each provider with its
 * preset defaults (so endpoints/fields are never blanked out), preserve saved
 * client secrets when the client sends an empty string (masked), and drop any
 * provider that is not a known preset and is incomplete.
 */
function sanitizeOAuthProviders(
  submitted: unknown,
  current: OAuthProviderConfig[]
): OAuthProviderConfig[] {
  if (!Array.isArray(submitted)) return current;

  const currentById = new Map(current.map((p) => [p.id, p]));
  const result: OAuthProviderConfig[] = [];

  for (const raw of submitted) {
    if (!raw || typeof raw !== 'object') continue;
    const p = raw as Record<string, unknown>;
    const id = String(p.id || '').trim();
    if (!id) continue;

    const preset = getPreset(id);
    if (!preset) {
      // Custom (non-preset) provider — keep as submitted if it has endpoints.
      const authorizeUrl = String(p.authorizeUrl || '').trim();
      const tokenUrl = String(p.tokenUrl || '').trim();
      if (!authorizeUrl || !tokenUrl) continue;
      result.push({
        id,
        label: String(p.label || id).trim().slice(0, 40),
        kind: 'oidc',
        enabled: Boolean(p.enabled),
        clientId: String(p.clientId || '').trim(),
        clientSecret:
          typeof p.clientSecret === 'string' && p.clientSecret.trim()
            ? p.clientSecret.trim()
            : String(currentById.get(id)?.clientSecret || ''),
        authorizeUrl,
        tokenUrl,
        userInfoUrl: String(p.userInfoUrl || '').trim(),
        secondaryEmailUrl: String(p.secondaryEmailUrl || '').trim(),
        scopes: String(p.scopes || '').trim(),
        pkce: p.pkce !== false,
        idField: String(p.idField || 'sub').trim(),
        emailField: String(p.emailField || 'email').trim(),
        nameField: String(p.nameField || 'name').trim(),
        avatarField: String(p.avatarField || 'picture').trim(),
        color: String(p.color || '#64748B').trim(),
      });
      continue;
    }

    const existing = currentById.get(id);
    const merged = resolveProvider(
      {
        id,
        label: preset.label,
        kind: preset.kind,
        enabled: Boolean(p.enabled),
        clientId: String(p.clientId || '').trim(),
        clientSecret:
          typeof p.clientSecret === 'string' && p.clientSecret.trim()
            ? p.clientSecret.trim()
            : String(existing?.clientSecret || ''),
        authorizeUrl: String(p.authorizeUrl || '').trim(),
        tokenUrl: String(p.tokenUrl || '').trim(),
        userInfoUrl: String(p.userInfoUrl ?? preset.userInfoUrl ?? '').trim(),
        secondaryEmailUrl: String(p.secondaryEmailUrl ?? preset.secondaryEmailUrl ?? '').trim(),
        scopes: String(p.scopes ?? preset.scopes ?? '').trim(),
        pkce: p.pkce !== false,
        idField: String(p.idField || preset.idField).trim(),
        emailField: String(p.emailField || preset.emailField).trim(),
        nameField: String(p.nameField || preset.nameField).trim(),
        avatarField: String(p.avatarField ?? preset.avatarField ?? '').trim(),
        color: preset.color,
      },
      preset
    );
    result.push(merged);
  }

  return result;
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  return NextResponse.json(await getAdminSettingsView());
}

export async function PATCH(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const current = await getEffectiveSettings();

    if (body.supportEmail && !isValidEmail(String(body.supportEmail).trim())) {
      return NextResponse.json({ error: 'Support email is invalid.' }, { status: 400 });
    }
    if (body.smtpFromEmail && !isValidEmail(String(body.smtpFromEmail).trim())) {
      return NextResponse.json({ error: 'SMTP From email is invalid.' }, { status: 400 });
    }

    const cleanUrl = (val: unknown, fallback: string) => {
      const s = String(val ?? fallback).trim().replace(/\/+$/, '');
      if (!s) return fallback;
      try {
        const parsed = new URL(s);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          return parsed.origin;
        }
        return fallback;
      } catch {
        return fallback;
      }
    };

    const cleanSupabaseUrl = (val: unknown, fallback: string) => {
      const s = String(val ?? fallback).trim().replace(/\/+$/, '');
      if (!s) return '';
      try {
        const parsed = new URL(s);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
        return parsed.toString().replace(/\/+$/, '');
      } catch {
        return '';
      }
    };

    const nextAnonKey = body.clearSupabaseAnonKey
      ? ''
      : typeof body.supabaseAnonKey === 'string' && body.supabaseAnonKey.trim().length > 0
      ? body.supabaseAnonKey.trim()
      : current.supabaseAnonKey;

    const nextServiceRoleKey = body.clearSupabaseServiceRoleKey
      ? ''
      : typeof body.supabaseServiceRoleKey === 'string' && body.supabaseServiceRoleKey.trim().length > 0
      ? body.supabaseServiceRoleKey.trim()
      : current.supabaseServiceRoleKey;

    const nextSmtpPassword = body.clearSmtpPassword
      ? ''
      : typeof body.smtpPassword === 'string' && body.smtpPassword.trim().length > 0
      ? body.smtpPassword.trim()
      : current.smtpPassword;

    const nextUrl = cleanSupabaseUrl(body.supabaseUrl, current.supabaseUrl);
    if (body.supabaseUrl !== undefined && String(body.supabaseUrl).trim() && !nextUrl) {
      return NextResponse.json(
        { error: 'Supabase URL must be a valid https://<project-ref>.supabase.co address.' },
        { status: 400 }
      );
    }

    const bool = (val: unknown, fallback: boolean) =>
      typeof val === 'boolean' ? val : fallback;

    const updated = {
      siteName: String(body.siteName ?? current.siteName).trim().slice(0, 40) || 'Devzard',
      rootDomain:
        String(body.rootDomain ?? current.rootDomain)
          .trim()
          .toLowerCase()
          .replace(/^https?:\/\//, '')
          .replace(/\/.*$/, '') || 'devzard.online',
      publicAppUrl: cleanUrl(body.publicAppUrl, current.publicAppUrl),
      defaultCurrency: String(body.defaultCurrency ?? current.defaultCurrency).trim().slice(0, 8) || 'Rs.',
      supportEmail: String(body.supportEmail ?? current.supportEmail).trim(),
      registrationEnabled: bool(body.registrationEnabled, current.registrationEnabled),
      allowMerchants: bool(body.allowMerchants, current.allowMerchants),
      defaultAdsOnNewStores: bool(body.defaultAdsOnNewStores, current.defaultAdsOnNewStores),
      maintenanceMode: bool(body.maintenanceMode, current.maintenanceMode),
      maintenanceMessage: String(body.maintenanceMessage ?? current.maintenanceMessage).trim().slice(0, 260),
      globalBannerEnabled: bool(body.globalBannerEnabled, current.globalBannerEnabled),
      globalBannerText: String(body.globalBannerText ?? current.globalBannerText).trim().slice(0, 200),
      // Supabase Auth
      supabaseEnabled: bool(body.supabaseEnabled, current.supabaseEnabled),
      supabaseUrl: nextUrl,
      supabaseAnonKey: nextAnonKey,
      supabaseServiceRoleKey: nextServiceRoleKey,
      supabaseGoogleEnabled: bool(body.supabaseGoogleEnabled, current.supabaseGoogleEnabled),
      supabaseGitHubEnabled: bool(body.supabaseGitHubEnabled, current.supabaseGitHubEnabled),
      supabaseEmailPasswordEnabled: bool(
        body.supabaseEmailPasswordEnabled,
        current.supabaseEmailPasswordEnabled
      ),
      supabaseEmailSignupEnabled: bool(body.supabaseEmailSignupEnabled, current.supabaseEmailSignupEnabled),
      supabaseEmailOtpEnabled: bool(body.supabaseEmailOtpEnabled, current.supabaseEmailOtpEnabled),
      // SMTP
      smtpEnabled: bool(body.smtpEnabled, current.smtpEnabled),
      smtpHost: String(body.smtpHost ?? current.smtpHost).trim(),
      smtpPort: Math.max(1, Math.min(65535, Number(body.smtpPort ?? current.smtpPort) || 587)),
      smtpSecure: bool(body.smtpSecure, current.smtpSecure),
      smtpUser: String(body.smtpUser ?? current.smtpUser).trim(),
      smtpPassword: nextSmtpPassword,
      smtpFromEmail: String(body.smtpFromEmail ?? current.smtpFromEmail).trim(),
      smtpFromName: String(body.smtpFromName ?? current.smtpFromName).trim().slice(0, 60) || 'Devzard',
      // Resend Email
      resendEnabled: bool(body.resendEnabled, current.resendEnabled),
      resendApiKey: body.clearResendApiKey
        ? ''
        : typeof body.resendApiKey === 'string' && body.resendApiKey.trim().length > 0
        ? body.resendApiKey.trim()
        : current.resendApiKey,
      resendFromEmail: String(body.resendFromEmail ?? current.resendFromEmail).trim(),
      resendFromName: String(body.resendFromName ?? current.resendFromName).trim().slice(0, 60) || 'Devzard',
      // Generic OAuth / OIDC providers
      oauthProviders: sanitizeOAuthProviders(body.oauthProviders, current.oauthProviders || []),
      // Cloudflare DNS / subdomain management
      cloudflareEnabled: bool(body.cloudflareEnabled, current.cloudflareEnabled),
      cloudflareAccountId: String(body.cloudflareAccountId ?? current.cloudflareAccountId).trim(),
      cloudflareZoneId: String(body.cloudflareZoneId ?? current.cloudflareZoneId).trim(),
      cloudflareZoneName: String(body.cloudflareZoneName ?? current.cloudflareZoneName).trim(),
      cloudflareApiToken: body.clearCloudflareApiToken
        ? ''
        : typeof body.cloudflareApiToken === 'string' && body.cloudflareApiToken.trim().length > 0
        ? body.cloudflareApiToken.trim()
        : current.cloudflareApiToken,
      updatedAt: new Date().toISOString(),
    };

    await mutateDb((d) => {
      d.settings = updated;
    });

    return NextResponse.json({
      message: 'Platform settings saved and applied live!',
      ...(await getAdminSettingsView()),
    });
  } catch (err) {
    console.error('Admin settings PATCH error:', err);
    return NextResponse.json({ error: 'Could not save settings.' }, { status: 500 });
  }
}
