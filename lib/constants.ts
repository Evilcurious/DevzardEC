export const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'devzard.online';

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const SESSION_COOKIE_NAME = 'devzard_session';

export const RESERVED_SUBDOMAINS = new Set([
  'www',
  'api',
  'app',
  'admin',
  'mail',
  'smtp',
  'ftp',
  'devzard',
  'dashboard',
  'merchant',
  'account',
  'login',
  'register',
  'signup',
  'signin',
  'auth',
  'store',
  'stores',
  'shop',
  'templates',
  'explore',
  'docs',
  'help',
  'support',
  'status',
  'billing',
  'pricing',
  'blog',
  'static',
  'assets',
  'cdn',
  'ns1',
  'ns2',
  'root',
  'localhost',
]);

export const STORE_CATEGORIES = [
  'All',
  'Fashion',
  'Electronics',
  'Food & Drink',
  'Fitness',
  'Home & Living',
  'Beauty',
  'Books',
  'Digital Goods',
  'Handmade',
  'General',
];

export const CURRENCIES = [
  { code: 'Rs.', label: 'PKR (Rs.)' },
  { code: '$', label: 'USD ($)' },
  { code: '€', label: 'EUR (€)' },
  { code: '£', label: 'GBP (£)' },
  { code: '₹', label: 'INR (₹)' },
  { code: 'AED ', label: 'AED' },
];

export function formatStoreUrl(subdomain: string): string {
  return `${subdomain}.${ROOT_DOMAIN}`;
}

/**
 * Pterodactyl-style per-website port assignment.
 * Each store gets a unique TCP port so a reverse proxy (nginx / Caddy) can
 * route the store's subdomain to the correct worker. Ports are allocated from
 * a high, non-conflicting range so they never collide with the app's own
 * HTTP port (3000/3001) or common services.
 */
export const STORE_PORT_RANGE_START = Number(process.env.STORE_PORT_RANGE_START) || 40000;
export const STORE_PORT_RANGE_END = Number(process.env.STORE_PORT_RANGE_END) || 49999;

/**
 * Compute the next free store port by scanning existing stores. If every port
 * in the range is taken, falls back to the start of the range (the caller is
 * responsible for uniqueness — stores are created one at a time).
 */
export function nextStorePort(usedPorts: number[]): number {
  const used = new Set(usedPorts);
  for (let p = STORE_PORT_RANGE_START; p <= STORE_PORT_RANGE_END; p += 1) {
    if (!used.has(p)) return p;
  }
  return STORE_PORT_RANGE_START;
}

/** Build the full URL for a store's dedicated port (used in reverse-proxy configs). */
export function formatStorePortUrl(subdomain: string, port: number): string {
  return `${subdomain}.${ROOT_DOMAIN}:${port}`;
}

export function formatPrice(amount: number, currency = 'Rs.'): string {
  const num = Number(amount) || 0;
  return `${currency}${currency.endsWith(' ') || currency.length > 2 ? ' ' : ''}${num.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`.replace(/\s+/g, ' ');
}

export function getGoogleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export type AuthProviderKind = 'local' | 'google' | 'github' | 'otp';

export function providerLabel(provider: AuthProviderKind | string | undefined): string {
  switch (provider) {
    case 'google':
      return 'Google';
    case 'github':
      return 'GitHub';
    case 'apple':
      return 'Apple';
    case 'microsoft':
      return 'Microsoft';
    case 'discord':
      return 'Discord';
    case 'slack':
      return 'Slack';
    case 'gitlab':
      return 'GitLab';
    case 'bitbucket':
      return 'Bitbucket';
    case 'facebook':
      return 'Facebook';
    case 'twitter':
      return 'X (Twitter)';
    case 'keycloak':
      return 'Keycloak';
    case 'authentik':
      return 'Authentik';
    case 'zitadel':
      return 'Zitadel';
    case 'otp':
      return 'Email OTP';
    case 'local':
      return 'Password';
    default:
      return provider || 'Auth';
  }
}
