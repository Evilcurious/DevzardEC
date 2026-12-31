import crypto from 'crypto';
import { getEffectiveSettings } from './settings';
import { getSupabaseConfig } from './supabase';
import type { OAuthProviderConfig, OAuthProviderKind } from './types';
import {
  OAUTH_PROVIDER_PRESETS,
  buildDefaultProviders,
  getPreset,
  resolveProvider,
} from './oauth-presets';

/**
 * Generic OAuth 2.0 / OIDC provider engine.
 *
 * Devzard can sign users in through ANY OAuth 2.0 / OIDC provider — the
 * mainstream ones (Google, GitHub, Apple, Microsoft, Discord, Slack, GitLab,
 * Bitbucket, Facebook, Twitter) ship as presets with known endpoints, and the
 * admin can add unlimited custom / open-source identity providers (Keycloak,
 * Authentik, Zitadel, ORY Hydra, generic OIDC, …) by filling in the endpoints
 * in Admin Panel → Platform Setup.
 *
 * The flow uses PKCE (RFC 7636) so no client secret is ever sent to the
 * browser. Credentials live only on the server (platform settings) and are
 * never exposed to the client.
 */

export {
  OAUTH_PROVIDER_PRESETS,
  buildDefaultProviders,
  getPreset,
  resolveProvider,
} from './oauth-presets';
export type { OAuthProviderPreset } from './oauth-presets';

/** All providers merged from settings + presets (admin-configured values win). */
export async function getOAuthProviders(): Promise<OAuthProviderConfig[]> {
  const s = await getEffectiveSettings();
  const saved = s.oauthProviders || [];
  const byId = new Map(saved.map((p) => [p.id, p]));
  const extra = saved.filter((p) => !getPreset(p.id));
  return [
    ...OAUTH_PROVIDER_PRESETS.map((p) => resolveProvider(byId.get(p.id), p)),
    ...extra,
  ];
}

/** A provider is usable through the generic flow when enabled + has clientId. */
export function isProviderConfigured(p: OAuthProviderConfig): boolean {
  return Boolean(p.enabled && p.clientId && p.authorizeUrl && p.tokenUrl);
}

/** Read a possibly-dotted field path from an object. */
function readField(obj: unknown, path: string): string {
  if (!path) return '';
  let cur: unknown = obj;
  for (const key of path.split('.')) {
    if (cur && typeof cur === 'object' && key in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[key];
    } else {
      return '';
    }
  }
  return cur == null ? '' : String(cur);
}

function base64url(buf: Buffer): string {
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = base64url(crypto.randomBytes(32));
  const codeChallenge = base64url(crypto.createHash('sha256').update(codeVerifier).digest());
  return { codeVerifier, codeChallenge };
}

/**
 * Build the authorize URL for a provider.
 */
export async function buildOAuthAuthorizeUrl(
  provider: OAuthProviderConfig,
  baseUrl: string
): Promise<{ authorizeUrl: string; codeVerifier: string; state: string } | null> {
  if (!isProviderConfigured(provider)) return null;

  const { codeVerifier, codeChallenge } = generatePkcePair();
  const state = base64url(crypto.randomBytes(16));
  const redirectUri = `${baseUrl}/api/auth/callback`;

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: provider.clientId,
    redirect_uri: redirectUri,
    state,
  });
  if (provider.scopes) params.set('scope', provider.scopes);
  if (provider.pkce) {
    params.set('code_challenge', codeChallenge);
    params.set('code_challenge_method', 'S256');
  }
  return { authorizeUrl: `${provider.authorizeUrl}?${params.toString()}`, codeVerifier, state };
}

interface TokenResponse {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  tokenType: string;
}

/** Exchange an authorization code for tokens (PKCE grant). */
export async function exchangeOAuthCode(
  provider: OAuthProviderConfig,
  code: string,
  codeVerifier: string,
  baseUrl: string
): Promise<{ session?: TokenResponse; error?: string }> {
  const redirectUri = `${baseUrl}/api/auth/callback`;
  const body: Record<string, unknown> = {
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    client_id: provider.clientId,
  };
  if (provider.clientSecret) body.client_secret = provider.clientSecret;
  if (provider.pkce && codeVerifier) body.code_verifier = codeVerifier;

  let res: Response;
  try {
    res = await fetch(provider.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams(Object.entries(body).map(([k, v]) => [k, String(v)])).toString(),
      cache: 'no-store',
    });
  } catch (err) {
    return { error: `Could not reach the ${provider.label} token endpoint.` };
  }

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    return { error: `${provider.label} returned a non-JSON token response (HTTP ${res.status}).` };
  }
  if (!res.ok) {
    const msg =
      (data.error_description as string) ||
      (data.error as string) ||
      (data.message as string) ||
      `Token exchange failed (HTTP ${res.status}).`;
    return { error: msg };
  }

  const accessToken = String(data.access_token || '');
  if (!accessToken) return { error: `${provider.label} did not return an access token.` };

  return {
    session: {
      accessToken,
      idToken: String(data.id_token || ''),
      refreshToken: String(data.refresh_token || ''),
      tokenType: String(data.token_type || 'Bearer'),
    },
  };
}

export interface OAuthProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl: string;
}

/** Decode a JWT payload (no signature verification — only used to read claims). */
function decodeJwtPayload(jwt: string): Record<string, unknown> {
  const parts = jwt.split('.');
  if (parts.length < 2) return {};
  try {
    const payload = parts[1];
    const json = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString(
      'utf-8'
    );
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return {};
  }
}

/**
 * Fetch the user profile from a provider. Uses the userinfo endpoint when
 * configured, otherwise decodes the id_token (Apple, OIDC). Falls back to a
 * secondary email endpoint (GitHub, Bitbucket) when the primary omits email.
 */
export async function fetchOAuthProfile(
  provider: OAuthProviderConfig,
  session: TokenResponse
): Promise<OAuthProfile> {
  let profile: Record<string, unknown> = {};

  if (provider.userInfoUrl) {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${session.accessToken}`,
      Accept: 'application/json',
    };
    try {
      const res = await fetch(provider.userInfoUrl, { headers, cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        try {
          profile = text ? JSON.parse(text) : {};
        } catch {
          profile = {};
        }
      }
    } catch {
      // ignore — fall back to id_token
    }
  }

  if (session.idToken) {
    const claims = decodeJwtPayload(session.idToken);
    profile = { ...claims, ...profile };
  }

  let email = readField(profile, provider.emailField);
  let id = readField(profile, provider.idField);
  const name = readField(profile, provider.nameField);
  const avatarUrl = readField(profile, provider.avatarField);

  if (!email && provider.secondaryEmailUrl) {
    try {
      const res = await fetch(provider.secondaryEmailUrl, {
        headers: { Authorization: `Bearer ${session.accessToken}`, Accept: 'application/json' },
        cache: 'no-store',
      });
      if (res.ok) {
        const text = await res.text();
        const data = text ? JSON.parse(text) : [];
        const arr = Array.isArray(data) ? data : [];
        const primary =
          arr.find((e) => e.primary && e.verified) || arr.find((e) => e.verified) || arr[0];
        if (primary) email = String(primary.email || '');
      }
    } catch {
      // ignore
    }
  }

  if (!id) id = email || crypto.randomUUID();
  if (!email) email = `${id}@${provider.id}.oauth`;

  return {
    id,
    email: email.toLowerCase(),
    name: name || email.split('@')[0],
    avatarUrl,
  };
}

/** Public provider info for the login/register UI. */
export interface OAuthProviderPublic {
  id: string;
  label: string;
  kind: OAuthProviderKind;
  color: string;
  configured: boolean;
  source: 'generic' | 'supabase' | null;
}

/**
 * Returns the list of sign-in providers the login/register pages should show.
 * A provider is shown when it is configured through the generic flow (clientId
 * present) OR, for Google/GitHub, when Supabase Auth has it enabled (so existing
 * Supabase-based setups keep working without re-entering client credentials).
 */
export async function getPublicOAuthProviders(): Promise<OAuthProviderPublic[]> {
  const providers = await getOAuthProviders();
  const sb = await getSupabaseConfig();
  const out: OAuthProviderPublic[] = [];
  for (const p of providers) {
    const generic = isProviderConfigured(p);
    let source: OAuthProviderPublic['source'] = null;
    let configured = false;
    if (generic) {
      configured = true;
      source = 'generic';
    } else if (p.id === 'google' && sb.googleEnabled) {
      configured = true;
      source = 'supabase';
    } else if (p.id === 'github' && sb.githubEnabled) {
      configured = true;
      source = 'supabase';
    }
    if (configured) {
      out.push({
        id: p.id,
        label: p.label,
        kind: p.kind,
        color: p.color,
        configured: true,
        source,
      });
    }
  }
  return out;
}
