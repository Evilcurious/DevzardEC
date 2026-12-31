import { getEffectiveSettings } from './settings';

/**
 * Cloudflare DNS + subdomain management.
 *
 * Lets a Devzard admin grant Devzard access to a Cloudflare account (API
 * token) so the platform can verify the zone, list DNS records, and create the
 * wildcard / per-store subdomain records that the multi-tenant storefront
 * routing (middleware.ts) expects.
 *
 * All calls use the Cloudflare v4 API with a Bearer token. Tokens should be
 * created with Zone:Edit permissions (and Account:Read for zone listing).
 */

const CF_API = 'https://api.cloudflare.com/client/v4';

export interface CloudflareConfig {
  enabled: boolean;
  apiToken: string;
  accountId: string;
  zoneId: string;
  zoneName: string;
}

export async function getCloudflareConfig(): Promise<CloudflareConfig> {
  const s = await getEffectiveSettings();
  return {
    enabled: Boolean(s.cloudflareEnabled),
    apiToken: (s.cloudflareApiToken || '').trim(),
    accountId: (s.cloudflareAccountId || '').trim(),
    zoneId: (s.cloudflareZoneId || '').trim(),
    zoneName: (s.cloudflareZoneName || '').trim(),
  };
}

export function isCloudflareConfigured(c: CloudflareConfig): boolean {
  return Boolean(c.enabled && c.apiToken);
}

interface CfResponse<T> {
  ok: boolean;
  status: number;
  data: T | null;
  errors: Array<{ code: number; message: string }>;
}

async function cfRequest<T = Record<string, unknown>>(
  cfg: CloudflareConfig,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown
): Promise<CfResponse<T>> {
  let res: Response;
  try {
    res = await fetch(`${CF_API}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${cfg.apiToken}`,
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
  } catch (err) {
    // Network/TLS failure — return a structured non-ok response so callers
    // (and the verify endpoint) degrade gracefully instead of throwing.
    const msg = err instanceof Error ? err.message : 'Network error reaching Cloudflare.';
    return { ok: false, status: 0, data: null, errors: [{ code: 0, message: msg }] };
  }
  const text = await res.text();
  let data: T | null = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text } as unknown as T;
  }
  const json = (data || {}) as { success?: boolean; errors?: Array<{ code: number; message: string }> };
  return {
    ok: res.ok && Boolean(json.success),
    status: res.status,
    data,
    errors: json.errors || [],
  };
}

export interface CloudflareZone {
  id: string;
  name: string;
  status: string;
  paused: boolean;
}

/** Verify the API token by listing zones. Returns zones on success. */
export async function cloudflareListZones(): Promise<{
  ok: boolean;
  zones: CloudflareZone[];
  error?: string;
}> {
  const cfg = await getCloudflareConfig();
  if (!isCloudflareConfigured(cfg)) {
    return { ok: false, zones: [], error: 'Cloudflare is not configured.' };
  }
  const res = await cfRequest<{ result: CloudflareZone[] }>(cfg, 'GET', '/zones?per_page=100');
  if (!res.ok) {
    const msg = res.errors[0]?.message || `Cloudflare API returned HTTP ${res.status}.`;
    return { ok: false, zones: [], error: msg };
  }
  const zones = res.data?.result || [];
  return { ok: true, zones };
}

export interface CloudflareDnsRecord {
  id: string;
  type: string;
  name: string;
  content: string;
  proxied: boolean;
  ttl: number;
}

export async function cloudflareListDnsRecords(
  zoneId: string,
  name?: string
): Promise<{ ok: boolean; records: CloudflareDnsRecord[]; error?: string }> {
  const cfg = await getCloudflareConfig();
  if (!isCloudflareConfigured(cfg)) {
    return { ok: false, records: [], error: 'Cloudflare is not configured.' };
  }
  const query = name ? `?name=${encodeURIComponent(name)}` : '';
  const res = await cfRequest<{ result: CloudflareDnsRecord[] }>(
    cfg,
    'GET',
    `/zones/${zoneId}/dns_records${query}`
  );
  if (!res.ok) {
    const msg = res.errors[0]?.message || `Cloudflare API returned HTTP ${res.status}.`;
    return { ok: false, records: [], error: msg };
  }
  return { ok: true, records: res.data?.result || [] };
}

/**
 * Create (or update) a DNS record. Used to provision a wildcard subdomain
 * (`*.domain`) or a per-store subdomain pointing at the Devzard server.
 */
export async function cloudflareUpsertDnsRecord(input: {
  zoneId: string;
  name: string;
  type: 'A' | 'CNAME' | 'TXT';
  content: string;
  proxied: boolean;
  ttl?: number;
}): Promise<{ ok: boolean; record?: CloudflareDnsRecord; error?: string }> {
  const cfg = await getCloudflareConfig();
  if (!isCloudflareConfigured(cfg)) {
    return { ok: false, error: 'Cloudflare is not configured.' };
  }
  if (!input.zoneId || !input.name || !input.content) {
    return { ok: false, error: 'Zone, record name and content are required.' };
  }

  // Try to reuse an existing record with the same type+name.
  const existing = await cloudflareListDnsRecords(input.zoneId, input.name);
  if (existing.ok) {
    const match = existing.records.find(
      (r) => r.name.toLowerCase() === input.name.toLowerCase() && r.type === input.type
    );
    if (match) {
      const res = await cfRequest<{ result: CloudflareDnsRecord }>(
        cfg,
        'PUT',
        `/zones/${input.zoneId}/dns_records/${match.id}`,
        {
          type: input.type,
          name: input.name,
          content: input.content,
          proxied: input.proxied,
          ttl: input.ttl ?? 1,
        }
      );
      if (!res.ok) {
        return { ok: false, error: res.errors[0]?.message || 'Cloudflare update failed.' };
      }
      return { ok: true, record: res.data?.result };
    }
  }

  const res = await cfRequest<{ result: CloudflareDnsRecord }>(
    cfg,
    'POST',
    `/zones/${input.zoneId}/dns_records`,
    {
      type: input.type,
      name: input.name,
      content: input.content,
      proxied: input.proxied,
      ttl: input.ttl ?? 1,
    }
  );
  if (!res.ok) {
    return { ok: false, error: res.errors[0]?.message || 'Cloudflare create failed.' };
  }
  return { ok: true, record: res.data?.result };
}

/**
 * Auto-provision a per-store subdomain DNS A record.
 *
 * When a store is created (or its subdomain changes), Devzard can automatically
 * create a Cloudflare A record for `<subdomain>.<zone>` pointing at the server's
 * public IP — so the store's domain resolves without manual DNS setup.
 *
 * The server IP is auto-detected from the VPS's public IP (via a lightweight
 * metadata check) or can be supplied explicitly via `serverIp`.
 */
export async function cloudflareProvisionStoreDns(input: {
  zoneId: string;
  zoneName: string;
  subdomain: string;
  serverIp?: string;
}): Promise<{ ok: boolean; record?: CloudflareDnsRecord; ip?: string; error?: string }> {
  const cfg = await getCloudflareConfig();
  if (!isCloudflareConfigured(cfg)) {
    return { ok: false, error: 'Cloudflare is not configured.' };
  }
  if (!input.zoneId || !input.zoneName || !input.subdomain) {
    return { ok: false, error: 'Zone and subdomain are required.' };
  }

  // Resolve the server's public IP. Try explicit input first, then auto-detect.
  let serverIp = (input.serverIp || '').trim();
  if (!serverIp) {
    serverIp = await detectPublicIp();
  }
  if (!serverIp) {
    return {
      ok: false,
      error:
        'Could not determine the server public IP. Set the server IP in Platform Setup or ensure outbound HTTPS works so auto-detection can run.',
    };
  }

  const recordName = `${input.subdomain}.${input.zoneName}`;
  const result = await cloudflareUpsertDnsRecord({
    zoneId: input.zoneId,
    name: recordName,
    type: 'A',
    content: serverIp,
    proxied: true,
    ttl: 1,
  });
  if (!result.ok) {
    return { ok: false, error: result.error };
  }
  return { ok: true, record: result.record, ip: serverIp };
}

/** Detect the server's public IP via a lightweight metadata endpoint. */
export async function detectPublicIp(): Promise<string> {
  const endpoints = [
    'https://api.ipify.org',
    'https://ifconfig.me/ip',
    'https://icanhazip.com',
  ];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, { cache: 'no-store', redirect: 'follow' });
      if (res.ok) {
        const ip = (await res.text()).trim();
        if (ip && /^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return ip;
      }
    } catch {
      // try next
    }
  }
  return '';
}

/** List all store subdomain DNS records (for the admin DNS table). */
export async function cloudflareListStoreDnsRecords(
  zoneId: string,
  zoneName: string
): Promise<{ ok: boolean; records: CloudflareDnsRecord[]; error?: string }> {
  return cloudflareListDnsRecords(zoneId);
}
