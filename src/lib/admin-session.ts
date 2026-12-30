import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "bewelz_admin_session";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export type AdminSession = { email: string; exp: number };

function secret() {
  return process.env.ADMIN_SESSION_SECRET ?? "";
}

export function createSessionToken(email: string): string {
  const key = secret();
  if (!key) {
    throw new Error("ADMIN_SESSION_SECRET is not configured");
  }
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + WEEK_MS } satisfies AdminSession),
    "utf8",
  ).toString("base64url");
  const sig = createHmac("sha256", key).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): AdminSession | null {
  if (!token) return null;
  const key = secret();
  if (!key) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", key).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AdminSession;
    if (!data.email || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) {
    timingSafeEqual(ba, ba);
    return false;
  }
  return timingSafeEqual(ba, bb);
}
