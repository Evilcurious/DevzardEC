import crypto from 'crypto';
import { getEffectiveSettings } from './settings';
import { mutateDb, toSafeUser } from './db';
import type { AuthProvider, SafeUser } from './types';

export type SupabaseOAuthProvider = 'google' | 'github';

export interface SupabaseConfig {
  configured: boolean;
  url: string;
  anonKey: string;
  serviceRoleKey: string;
  googleEnabled: boolean;
  githubEnabled: boolean;
  emailPasswordEnabled: boolean;
  signupEnabled: boolean;
  otpEnabled: boolean;
  baseUrl: string;
}

export interface AuthProviderAvailability {
  configured: boolean;
  google: boolean;
  github: boolean;
  emailPassword: boolean;
  emailOtp: boolean;
  signup: boolean;
}

/** Effective Supabase Auth configuration (admin panel settings with env fallback). */
export async function getSupabaseConfig(): Promise<SupabaseConfig> {
  const s = await getEffectiveSettings();
  const url = (s.supabaseUrl || process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (s.supabaseAnonKey || process.env.SUPABASE_ANON_KEY || '').trim();
  const serviceRoleKey = (
    s.supabaseServiceRoleKey ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
  const baseUrl = (s.publicAppUrl || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000')
    .trim()
    .replace(/\/+$/, '');

  const configured = Boolean(url && anonKey);
  const master = Boolean(s.supabaseEnabled);

  return {
    configured,
    url,
    anonKey,
    serviceRoleKey,
    googleEnabled: configured && master && Boolean(s.supabaseGoogleEnabled),
    githubEnabled: configured && master && Boolean(s.supabaseGitHubEnabled),
    emailPasswordEnabled: configured && master && Boolean(s.supabaseEmailPasswordEnabled),
    signupEnabled: configured && master && Boolean(s.supabaseEmailSignupEnabled && s.registrationEnabled),
    otpEnabled: configured && master && Boolean(s.supabaseEmailOtpEnabled),
    baseUrl,
  };
}

export async function getAuthProviderAvailability(): Promise<AuthProviderAvailability> {
  const c = await getSupabaseConfig();
  return {
    configured: c.configured,
    google: c.googleEnabled,
    github: c.githubEnabled,
    // Email + password is always offered: through Supabase when configured
    // (respecting the admin toggle), or via local password accounts when
    // Supabase is not configured — so the platform is always bootstrappable.
    emailPassword: c.configured ? c.emailPasswordEnabled : true,
    emailOtp: c.otpEnabled,
    signup: c.signupEnabled,
  };
}

/** RFC 7636 base64url (no padding, +/→-_). */
function base64url(buf: Buffer): string {
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

/**
 * Generates an OAuth 2.0 PKCE (RFC 7636) code_verifier / code_challenge pair.
 * Supabase issues a `code` to the app callback only when the authorize request
 * carries a `code_challenge`; without PKCE it delivers tokens directly and the
 * callback never receives a `code`. The verifier is stored in a cookie and sent
 * back with the token exchange.
 */
export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = base64url(crypto.randomBytes(32));
  const codeChallenge = base64url(crypto.createHash('sha256').update(codeVerifier).digest());
  return { codeVerifier, codeChallenge };
}

/**
 * Builds the Supabase OAuth authorize URL for a provider with PKCE enabled.
 * Returns the URL plus the code_verifier the caller must persist (as a cookie)
 * so the callback can complete the PKCE exchange.
 */
export async function supabaseOAuthAuthorizeUrl(
  provider: SupabaseOAuthProvider
): Promise<{ authorizeUrl: string; codeVerifier: string } | null> {
  const c = await getSupabaseConfig();
  if (!c.configured) return null;
  const redirectTo = `${c.baseUrl}/api/auth/callback`;
  const { codeVerifier, codeChallenge } = generatePkcePair();
  const params = new URLSearchParams({
    provider,
    redirect_to: redirectTo,
    skip_browser_redirect: 'true',
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });
  if (provider === 'google') params.set('scopes', 'openid email profile');
  return { authorizeUrl: `${c.url}/auth/v1/authorize?${params.toString()}`, codeVerifier };
}

interface SupabaseResponse<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data: T | null;
}

async function supabaseRequest<T = Record<string, unknown>>(
  cfg: SupabaseConfig,
  path: string,
  init: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: unknown;
    accessToken?: string;
    apikey?: string;
  } = {}
): Promise<SupabaseResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: init.apikey || cfg.anonKey,
  };
  if (init.accessToken) headers.Authorization = `Bearer ${init.accessToken}`;

  const res = await fetch(`${cfg.url}/auth/v1${path}`, {
    method: init.method || 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: 'no-store',
  });

  const text = await res.text();
  let data: T | null = null;
  if (text) {
    try {
      data = JSON.parse(text) as T;
    } catch {
      data = { raw: text } as unknown as T;
    }
  }
  return { ok: res.ok, status: res.status, data };
}

export interface SupabaseSession {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: SupabaseUser;
}

export interface SupabaseUser {
  id: string;
  email: string;
  emailConfirmedAt: string | null;
  lastSignInAt: string | null;
  provider: string;
  providers: string[];
  metadata: Record<string, unknown>;
  avatarUrl?: string;
}

function normalizeSupabaseUser(raw: Record<string, unknown>): SupabaseUser {
  const appMetadata = (raw.app_metadata || {}) as Record<string, unknown>;
  const userMetadata = (raw.user_metadata || {}) as Record<string, unknown>;
  const identities = (raw.identities || []) as Array<Record<string, unknown>>;

  const provider =
    String(raw.last_sign_in_provider || appMetadata.provider || identities[0]?.provider || 'email');
  const providers = identities
    .map((i) => String(i.provider || ''))
    .filter(Boolean);

  const avatarUrl =
    (userMetadata.avatar_url as string) ||
    (userMetadata.picture as string) ||
    (userMetadata.avatar as string) ||
    '';

  return {
    id: String(raw.id || ''),
    email: String(raw.email || '').toLowerCase(),
    emailConfirmedAt: (raw.email_confirmed_at as string) || null,
    lastSignInAt: (raw.last_sign_in_at as string) || null,
    provider,
    providers: providers.length ? providers : [provider],
    metadata: userMetadata,
    avatarUrl,
  };
}

function uniqueUsername(base: string, taken: (name: string) => boolean): string {
  let name = base.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').slice(0, 18);
  if (name.length < 3) name = `user_${crypto.randomBytes(3).toString('hex')}`;
  let candidate = name;
  let i = 0;
  while (taken(candidate)) {
    i += 1;
    candidate = `${name}_${crypto.randomBytes(2).toString('hex')}`.slice(0, 24);
    if (i > 20) break;
  }
  return candidate;
}

/**
 * Mirrors a Supabase identity into the local Devzard database so existing
 * features (stores, orders, likes, roles, merchant upgrades) keep working.
 * Returns null when the matched local account is suspended.
 */
export async function upsertLocalUser(input: {
  supabaseId?: string;
  email: string;
  username?: string;
  avatarUrl?: string;
  provider: AuthProvider;
  emailVerified?: boolean;
}): Promise<SafeUser | null> {
  const email = input.email.trim().toLowerCase();
  if (!email) throw new Error('Email is required.');

  const now = new Date().toISOString();
  let results: { user: SafeUser | null; created: boolean } = { user: null, created: false };

  await mutateDb((db) => {
    let user =
      (input.supabaseId ? db.users.find((u) => u.supabaseId === input.supabaseId) : undefined) ||
      db.users.find((u) => u.email.toLowerCase() === email) ||
      undefined;

    if (user) {
      user.email = email;
      user.authProvider = input.provider;
      if (input.supabaseId) user.supabaseId = input.supabaseId;
      if (input.provider === 'google') user.googleId = input.supabaseId || user.googleId;
      if (input.provider === 'github') user.githubId = input.supabaseId || user.githubId;
      if (input.avatarUrl && !user.avatarUrl) user.avatarUrl = input.avatarUrl;
      if (typeof input.emailVerified === 'boolean') user.emailVerified = input.emailVerified;
      user.updatedAt = now;
      results = { user: user.isSuspended ? null : toSafeUser(user), created: false };
      return;
    }

    const username = uniqueUsername(
      input.username || email.split('@')[0],
      (name) => db.users.some((u) => u.username.toLowerCase() === name)
    );

    const created = {
      id: `user-${crypto.randomUUID()}`,
      username,
      email,
      passwordHash: '',
      salt: '',
      authProvider: input.provider,
      supabaseId: input.supabaseId,
      googleId: input.provider === 'google' ? input.supabaseId : undefined,
      githubId: input.provider === 'github' ? input.supabaseId : undefined,
      emailVerified: Boolean(input.emailVerified),
      avatarUrl: input.avatarUrl || '',
      bio: '',
      role: 'user' as const,
      isMerchant: false,
      isSuspended: false,
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(created);
    results = { user: toSafeUser(created), created: true };
  });

  return results.user;
}

export async function signUpWithEmail(input: {
  email: string;
  password?: string;
  username?: string;
}): Promise<
  | { status: 'verified'; session: SupabaseSession }
  | { status: 'verification_required'; userId?: string }
  | { status: 'error'; error: string; code: number }
> {
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return { status: 'error', error: 'Supabase Auth is not configured.', code: 400 };

  const body: Record<string, unknown> = {
    email: input.email,
    data: { username: input.username || input.email.split('@')[0] },
  };
  if (input.password) body.password = input.password;

  const res = await supabaseRequest(cfg, '/signup', { method: 'POST', body });
  if (!res.ok) {
    const msg =
      (res.data as { msg?: string; error_description?: string; message?: string } | null)?.msg ||
      (res.data as { message?: string } | null)?.message ||
      'Could not create your account.';
    return { status: 'error', error: msg, code: res.status === 400 ? 400 : 502 };
  }

  const data = res.data as Record<string, unknown>;
  const sessionRaw = data.session as Record<string, unknown> | null;
  if (sessionRaw?.access_token) {
    return { status: 'verified', session: normalizeSession(sessionRaw) };
  }
  return {
    status: 'verification_required',
    userId: (data.user as Record<string, unknown> | null)?.id as string | undefined,
  };
}

/**
 * Creates a Supabase user silently via the admin API (service_role key).
 * This sends NO email — no confirmation link — so the only message the user
 * receives is the OTP verification code, which is sent separately by
 * sendEmailOtp(). We set email_confirmation_required:false so the account is
 * confirmed immediately; the OTP then acts purely as the sign-in step.
 *
 * Returns alreadyExists=true when the email is already registered, so the
 * caller can fall back to OTP verification for existing accounts.
 */
export async function createUserSilently(input: {
  email: string;
  password?: string;
  username?: string;
}): Promise<{ ok: boolean; userId?: string; alreadyExists?: boolean; error?: string }> {
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return { ok: false, error: 'Supabase Auth is not configured.' };

  const body: Record<string, unknown> = {
    email: input.email,
    email_confirmation_required: false,
    user_metadata: { username: input.username || input.email.split('@')[0] },
  };
  if (input.password) body.password = input.password;

  const res = await supabaseRequest(cfg, '/users', {
    method: 'POST',
    body,
    apikey: cfg.serviceRoleKey,
  });

  if (!res.ok) {
    const msg =
      (res.data as { msg?: string; message?: string; error_description?: string } | null)?.msg ||
      (res.data as { message?: string } | null)?.message ||
      (res.data as { error_description?: string } | null)?.error_description ||
      'Could not create your account.';
    const alreadyExists = /already|duplicate|22P01/i.test(msg) || res.status === 422;
    return { ok: false, alreadyExists, error: msg };
  }

  const data = res.data as Record<string, unknown>;
  const userId = String(
    (data.id as string) ||
      ((data.user as Record<string, unknown> | null)?.id as string) ||
      ''
  );
  return { ok: true, userId: userId || undefined };
}

export async function signInWithPassword(input: {
  email: string;
  password: string;
}): Promise<{ session?: SupabaseSession; error?: string; code?: number }> {
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return { error: 'Supabase Auth is not configured.', code: 400 };

  const res = await supabaseRequest(cfg, '/token?grant_type=password', {
    method: 'POST',
    body: { email: input.email, password: input.password },
  });
  if (!res.ok) {
    const msg =
      (res.data as { error_description?: string; msg?: string; message?: string } | null)
        ?.error_description ||
      (res.data as { msg?: string; message?: string } | null)?.msg ||
      'Invalid email or password.';
    return { error: msg, code: res.status === 400 ? 401 : 502 };
  }
  return { session: normalizeSession(res.data as Record<string, unknown>) };
}

export async function sendEmailOtp(input: {
  email: string;
  shouldCreateUser?: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return { ok: false, error: 'Supabase Auth is not configured.' };

  const res = await supabaseRequest(cfg, '/otp', {
    method: 'POST',
    body: {
      email: input.email,
      should_create_user: input.shouldCreateUser !== false,
      data: { source: 'devzard' },
    },
  });
  if (!res.ok) {
    const msg =
      (res.data as { msg?: string; message?: string } | null)?.msg ||
      (res.data as { message?: string } | null)?.message ||
      'Could not send the verification email.';
    return { ok: false, error: msg };
  }
  return { ok: true };
}

/**
 * Supabase can deliver either a numeric OTP or a token-hash link depending on
 * the project's "magic link" setting. We try the numeric code first, then the
 * token-hash form, so both email styles verify correctly.
 */
export async function verifyEmailOtp(input: {
  email: string;
  token: string;
  type: 'signup' | 'email' | 'email_change' | 'magiclink';
}): Promise<{ session?: SupabaseSession; error?: string; code?: number }> {
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return { error: 'Supabase Auth is not configured.', code: 400 };

  const attempts = [
    { type: input.type, token: input.token, email: input.email },
    { type: input.type, token_hash: input.token, email: input.email },
  ];

  let lastError = 'That verification code is invalid or has expired.';
  for (const attempt of attempts) {
    const res = await supabaseRequest(cfg, '/verify', { method: 'POST', body: attempt });
    if (res.ok && res.data) {
      const session = normalizeSession(res.data as Record<string, unknown>);
      if (session.accessToken) return { session };
      // Email confirmed but no session (e.g. signup without password) — sign in via OTP again
      return { session };
    }
    lastError =
      (res.data as { msg?: string; message?: string; error_description?: string } | null)?.msg ||
      (res.data as { error_description?: string } | null)?.error_description ||
      lastError;
  }
  return { error: lastError, code: 401 };
}

/**
 * Exchanges an OAuth authorization `code` for a Supabase session using the
 * PKCE grant (grant_type=pkce). The code_verifier — generated when the
 * authorize URL was built and persisted by the caller — must be sent back;
 * without it Supabase rejects the exchange with `pkce_code_verifier_not_found`.
 */
export async function exchangeOAuthCode(
  code: string,
  codeVerifier?: string
): Promise<{
  session?: SupabaseSession;
  error?: string;
}> {
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return { error: 'Supabase Auth is not configured.' };

  const body: Record<string, unknown> = { auth_code: code };
  if (codeVerifier) body.code_verifier = codeVerifier;

  const res = await supabaseRequest(cfg, '/token?grant_type=pkce', {
    method: 'POST',
    body,
  });
  if (!res.ok) {
    const msg =
      (res.data as { error_description?: string; msg?: string } | null)?.error_description ||
      (res.data as { msg?: string } | null)?.msg ||
      'Could not complete the sign-in. Please try again.';
    console.error('Supabase OAuth PKCE code exchange failed:', res.status, msg);
    return { error: msg };
  }
  const session = normalizeSession(res.data as Record<string, unknown>);
  if (!session.accessToken) return { error: 'Supabase did not return a session.' };
  return { session };
}

export async function fetchSupabaseUser(accessToken: string): Promise<SupabaseUser | null> {
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return null;
  const res = await supabaseRequest(cfg, '/user', { method: 'GET', accessToken });
  if (!res.ok || !res.data) return null;
  return normalizeSupabaseUser(res.data as Record<string, unknown>);
}

/** Sends a confirmation message to the NEW email address (secure email change). */
export async function requestEmailChange(input: {
  accessToken: string;
  newEmail: string;
}): Promise<{ ok: boolean; error?: string }> {
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return { ok: false, error: 'Supabase Auth is not configured.' };

  const res = await supabaseRequest(cfg, '/user', {
    method: 'PUT',
    accessToken: input.accessToken,
    body: { email: input.newEmail },
  });
  if (!res.ok) {
    return {
      ok: false,
      error:
        (res.data as { msg?: string; message?: string } | null)?.msg ||
        (res.data as { message?: string } | null)?.message ||
        'Could not start the email change. Please try again.',
    };
  }
  return { ok: true };
}

export async function signOutSupabase(accessToken?: string): Promise<void> {
  if (!accessToken) return;
  const cfg = await getSupabaseConfig();
  if (!cfg.configured) return;
  try {
    await supabaseRequest(cfg, '/logout', { method: 'POST', accessToken });
  } catch {
    // ignore — local session is cleared regardless
  }
}

function normalizeSession(raw: Record<string, unknown>): SupabaseSession {
  const userRaw = (raw.user || {}) as Record<string, unknown>;
  const user = normalizeSupabaseUser(userRaw);
  return {
    accessToken: String(raw.access_token || ''),
    refreshToken: String(raw.refresh_token || ''),
    expiresIn: Number(raw.expires_in || 3600),
    user,
  };
}

export function providerFromSupabaseUser(user: SupabaseUser): AuthProvider {
  const joined = user.providers.join(' ').toLowerCase();
  if (joined.includes('github')) return 'github';
  if (joined.includes('google')) return 'google';
  if (user.provider === 'email' && !user.emailConfirmedAt) return 'otp';
  return 'otp';
}

// Re-exported from constants so client components can import it without pulling
// in the server-only `fs`-based DB layer.
export { providerLabel } from './constants';
