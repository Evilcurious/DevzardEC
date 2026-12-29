/**
 * Lightweight in-process rate limiter for auth endpoints.
 *
 * Vercel runs Next.js serverless functions on separate instances, so this is a
 * per-instance baseline. It still blocks the common brute-force pattern
 * (e.g. hammering login or OTP endpoints from one process) and is combined with
 * Supabase's own email rate limiting for the OTP/send path.
 */

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCK_MS = 5 * 60 * 1000; // 5-minute lock after too many failures

interface AttemptState {
  count: number;
  firstAt: number;
  lockedUntil: number;
}

const store = new Map<string, AttemptState>();

/** Async wrapper: returns true if the key is currently locked out. */
export async function checkRateLimit(key: string): Promise<boolean> {
  return isRateLimited(key);
}

export function isRateLimited(key: string): boolean {
  const state = store.get(key);
  if (!state) return false;
  const now = Date.now();
  if (state.lockedUntil > now) return true;
  if (state.firstAt + WINDOW_MS < now) {
    store.delete(key);
    return false;
  }
  return false;
}

export function recordFailure(key: string): { locked: boolean; remaining: number } {
  const now = Date.now();
  let state = store.get(key);
  if (!state || state.firstAt + WINDOW_MS < now) {
    state = { count: 0, firstAt: now, lockedUntil: 0 };
  }
  state.count += 1;
  if (state.count >= MAX_ATTEMPTS) {
    state.lockedUntil = now + LOCK_MS;
  }
  store.set(key, state);
  return {
    locked: state.lockedUntil > now,
    remaining: Math.max(0, MAX_ATTEMPTS - state.count),
  };
}

export function clearRateLimit(key: string): void {
  store.delete(key);
}
