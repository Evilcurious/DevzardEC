import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { mutateDb, readDb, toSafeUser } from './db';
import { generateToken } from './security';
import { SESSION_COOKIE_NAME } from './constants';
import type { AuthProvider, SafeUser, Session, User } from './types';

const SESSION_DAYS = 30;

/**
 * Cookies must be Secure when served over HTTPS. On Vercel/proxy deployments
 * the `x-forwarded-proto` header tells us the real protocol, so we honor it
 * even when COOKIE_SECURE isn't explicitly set.
 */
export function isSecureRequest(): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  const proto = (headers().get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
  return proto === 'https';
}

export async function createSession(
  userId: string,
  extras?: {
    provider?: AuthProvider;
    supabaseAccessToken?: string;
    supabaseRefreshToken?: string;
  }
): Promise<string> {
  const token = generateToken(32);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await mutateDb((db) => {
    // Prune expired sessions opportunistically
    const nowIso = now.toISOString();
    db.sessions = db.sessions.filter((s) => s.expiresAt > nowIso);
    db.sessions.push({
      token,
      userId,
      createdAt: nowIso,
      expiresAt: expiresAt.toISOString(),
      provider: extras?.provider,
      supabaseAccessToken: extras?.supabaseAccessToken,
      supabaseRefreshToken: extras?.supabaseRefreshToken,
    });
  });

  return token;
}

export async function destroySession(token?: string): Promise<void> {
  if (!token) return;
  await mutateDb((db) => {
    db.sessions = db.sessions.filter((s) => s.token !== token);
  });
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(),
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(),
    path: '/',
    maxAge: 0,
  });
}

export function getSessionTokenFromCookies(): string | undefined {
  return cookies().get(SESSION_COOKIE_NAME)?.value;
}

export async function getCurrentSession(): Promise<{ user: User; session: Session } | null> {
  const token = getSessionTokenFromCookies();
  if (!token) return null;

  const db = await readDb();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  if (session.expiresAt < new Date().toISOString()) return null;

  const user = db.users.find((u) => u.id === session.userId);
  if (!user || user.isSuspended) return null;
  return { user, session };
}

export async function getCurrentUserRaw(): Promise<User | null> {
  return (await getCurrentSession())?.user || null;
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const user = await getCurrentUserRaw();
  return user ? toSafeUser(user) : null;
}

export async function requireAuth(): Promise<{ user: SafeUser; error?: undefined } | { user?: undefined; error: NextResponse }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: 'Authentication required. Please log in.' }, { status: 401 }) };
  }
  return { user };
}

export async function requireAdmin(): Promise<{ user: SafeUser; error?: undefined } | { user?: undefined; error: NextResponse }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };
  }
  if (user.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Admin access required.' }, { status: 403 }) };
  }
  return { user };
}
