import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { getAdminSettingsView, getEffectiveSettings } from '@/lib/settings';
import { isValidEmail } from '@/lib/security';

export const dynamic = 'force-dynamic';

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
