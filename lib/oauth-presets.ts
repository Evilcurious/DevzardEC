import type { OAuthProviderConfig, OAuthProviderKind } from './types';

/**
 * Pure OAuth provider preset definitions and helpers — no settings/db imports,
 * so this module can be safely imported by the settings layer without creating
 * a circular dependency.
 */

export interface OAuthProviderPreset {
  id: string;
  label: string;
  kind: OAuthProviderKind;
  color: string;
  scopes: string;
  authorizeUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  secondaryEmailUrl: string;
  idField: string;
  emailField: string;
  nameField: string;
  avatarField: string;
  /** Whether this provider's credentials are managed directly in Devzard. */
  selfHosted: boolean;
}

/**
 * Preset provider definitions. Standard providers use their well-known
 * endpoints; OIDC presets ship with placeholder URLs the admin fills in.
 */
export const OAUTH_PROVIDER_PRESETS: OAuthProviderPreset[] = [
  {
    id: 'google',
    label: 'Google',
    kind: 'standard',
    color: '#4285F4',
    scopes: 'openid email profile',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
    secondaryEmailUrl: '',
    idField: 'sub',
    emailField: 'email',
    nameField: 'name',
    avatarField: 'picture',
    selfHosted: false,
  },
  {
    id: 'github',
    label: 'GitHub',
    kind: 'standard',
    color: '#181717',
    scopes: 'read:user user:email',
    authorizeUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
    secondaryEmailUrl: 'https://api.github.com/user/emails',
    idField: 'id',
    emailField: 'email',
    nameField: 'name',
    avatarField: 'avatar_url',
    selfHosted: false,
  },
  {
    id: 'apple',
    label: 'Apple',
    kind: 'standard',
    color: '#000000',
    scopes: 'name email',
    authorizeUrl: 'https://appleid.apple.com/auth/authorize',
    tokenUrl: 'https://appleid.apple.com/auth/token',
    userInfoUrl: '', // Apple returns claims in the id_token (JWT)
    secondaryEmailUrl: '',
    idField: 'sub',
    emailField: 'email',
    nameField: 'name',
    avatarField: '',
    selfHosted: false,
  },
  {
    id: 'microsoft',
    label: 'Microsoft',
    kind: 'standard',
    color: '#0078D4',
    scopes: 'openid email profile User.Read',
    authorizeUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    userInfoUrl: 'https://graph.microsoft.com/v1.0/me',
    secondaryEmailUrl: '',
    idField: 'id',
    emailField: 'mail',
    nameField: 'displayName',
    avatarField: '',
    selfHosted: false,
  },
  {
    id: 'discord',
    label: 'Discord',
    kind: 'standard',
    color: '#5865F2',
    scopes: 'identify email',
    authorizeUrl: 'https://discord.com/oauth2/authorize',
    tokenUrl: 'https://discord.com/api/oauth2/token',
    userInfoUrl: 'https://discord.com/api/users/@me',
    secondaryEmailUrl: '',
    idField: 'id',
    emailField: 'email',
    nameField: 'username',
    avatarField: 'avatar',
    selfHosted: false,
  },
  {
    id: 'slack',
    label: 'Slack',
    kind: 'standard',
    color: '#4A154B',
    scopes: 'openid profile email',
    authorizeUrl: 'https://slack.com/oauth/v2/authorize',
    tokenUrl: 'https://slack.com/api/oauth.v2.access',
    userInfoUrl: 'https://slack.com/api/users.identity',
    secondaryEmailUrl: '',
    idField: 'user.id',
    emailField: 'user.email',
    nameField: 'user.name',
    avatarField: 'user.image_512',
    selfHosted: false,
  },
  {
    id: 'gitlab',
    label: 'GitLab',
    kind: 'standard',
    color: '#FC6D26',
    scopes: 'read_user',
    authorizeUrl: 'https://gitlab.com/oauth/authorize',
    tokenUrl: 'https://gitlab.com/oauth/token',
    userInfoUrl: 'https://gitlab.com/api/v4/user',
    secondaryEmailUrl: '',
    idField: 'id',
    emailField: 'email',
    nameField: 'name',
    avatarField: 'avatar_url',
    selfHosted: false,
  },
  {
    id: 'bitbucket',
    label: 'Bitbucket',
    kind: 'standard',
    color: '#0052CC',
    scopes: '',
    authorizeUrl: 'https://bitbucket.org/site/oauth2/authorize',
    tokenUrl: 'https://bitbucket.org/site/oauth2/access_token',
    userInfoUrl: 'https://api.bitbucket.org/2.0/user',
    secondaryEmailUrl: 'https://api.bitbucket.org/2.0/user/emails',
    idField: 'uuid',
    emailField: 'email',
    nameField: 'display_name',
    avatarField: 'profile.avatar',
    selfHosted: false,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    kind: 'standard',
    color: '#1877F2',
    scopes: 'email public_profile',
    authorizeUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v19.0/oauth/access_token',
    userInfoUrl: 'https://graph.facebook.com/me?fields=id,name,email,picture.type(large)',
    secondaryEmailUrl: '',
    idField: 'id',
    emailField: 'email',
    nameField: 'name',
    avatarField: 'picture.data.url',
    selfHosted: false,
  },
  {
    id: 'twitter',
    label: 'X (Twitter)',
    kind: 'standard',
    color: '#000000',
    scopes: 'users.read tweet.read',
    authorizeUrl: 'https://twitter.com/i/oauth2/authorize',
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    userInfoUrl: 'https://api.twitter.com/2/users/me',
    secondaryEmailUrl: '',
    idField: 'data.id',
    emailField: '', // Twitter OAuth2 does not expose email by default
    nameField: 'data.name',
    avatarField: 'data.profile_image_url',
    selfHosted: false,
  },
  {
    id: 'keycloak',
    label: 'Keycloak (OIDC)',
    kind: 'oidc',
    color: '#4B6CB7',
    scopes: 'openid email profile',
    authorizeUrl: '',
    tokenUrl: '',
    userInfoUrl: '',
    secondaryEmailUrl: '',
    idField: 'sub',
    emailField: 'email',
    nameField: 'name',
    avatarField: 'picture',
    selfHosted: true,
  },
  {
    id: 'authentik',
    label: 'Authentik (OIDC)',
    kind: 'oidc',
    color: '#1B6DC1',
    scopes: 'openid email profile',
    authorizeUrl: '',
    tokenUrl: '',
    userInfoUrl: '',
    secondaryEmailUrl: '',
    idField: 'sub',
    emailField: 'email',
    nameField: 'name',
    avatarField: 'picture',
    selfHosted: true,
  },
  {
    id: 'zitadel',
    label: 'Zitadel (OIDC)',
    kind: 'oidc',
    color: '#5C4EE5',
    scopes: 'openid email profile',
    authorizeUrl: '',
    tokenUrl: '',
    userInfoUrl: '',
    secondaryEmailUrl: '',
    idField: 'sub',
    emailField: 'email',
    nameField: 'name',
    avatarField: 'picture',
    selfHosted: true,
  },
  {
    id: 'custom',
    label: 'Custom OIDC',
    kind: 'oidc',
    color: '#64748B',
    scopes: 'openid email profile',
    authorizeUrl: '',
    tokenUrl: '',
    userInfoUrl: '',
    secondaryEmailUrl: '',
    idField: 'sub',
    emailField: 'email',
    nameField: 'name',
    avatarField: 'picture',
    selfHosted: true,
  },
];

export function getPreset(id: string): OAuthProviderPreset | undefined {
  return OAUTH_PROVIDER_PRESETS.find((p) => p.id === id);
}

/** Build the default provider list (presets, Google/GitHub enabled, rest off). */
export function buildDefaultProviders(): OAuthProviderConfig[] {
  return OAUTH_PROVIDER_PRESETS.map((p) => ({
    id: p.id,
    label: p.label,
    kind: p.kind,
    enabled: p.id === 'google' || p.id === 'github',
    clientId: '',
    clientSecret: '',
    authorizeUrl: p.authorizeUrl,
    tokenUrl: p.tokenUrl,
    userInfoUrl: p.userInfoUrl,
    secondaryEmailUrl: p.secondaryEmailUrl,
    scopes: p.scopes,
    pkce: true,
    idField: p.idField,
    emailField: p.emailField,
    nameField: p.nameField,
    avatarField: p.avatarField,
    color: p.color,
  }));
}

/**
 * Merge saved admin config with the preset so endpoints/fields are never lost
 * when the admin only toggles a provider or fills in credentials.
 */
export function resolveProvider(
  saved: OAuthProviderConfig | undefined,
  preset: OAuthProviderPreset
): OAuthProviderConfig {
  const base: OAuthProviderConfig = {
    id: preset.id,
    label: preset.label,
    kind: preset.kind,
    enabled: false,
    clientId: '',
    clientSecret: '',
    authorizeUrl: preset.authorizeUrl,
    tokenUrl: preset.tokenUrl,
    userInfoUrl: preset.userInfoUrl,
    secondaryEmailUrl: preset.secondaryEmailUrl,
    scopes: preset.scopes,
    pkce: true,
    idField: preset.idField,
    emailField: preset.emailField,
    nameField: preset.nameField,
    avatarField: preset.avatarField,
    color: preset.color,
  };
  if (!saved) return base;
  return {
    ...base,
    ...saved,
    authorizeUrl: saved.authorizeUrl || preset.authorizeUrl,
    tokenUrl: saved.tokenUrl || preset.tokenUrl,
    userInfoUrl: saved.userInfoUrl ?? preset.userInfoUrl,
    secondaryEmailUrl: saved.secondaryEmailUrl ?? preset.secondaryEmailUrl,
    scopes: saved.scopes || preset.scopes,
    pkce: saved.pkce ?? true,
    idField: saved.idField || preset.idField,
    emailField: saved.emailField ?? preset.emailField,
    nameField: saved.nameField ?? preset.nameField,
    avatarField: saved.avatarField ?? preset.avatarField,
    color: saved.color || preset.color,
  };
}
