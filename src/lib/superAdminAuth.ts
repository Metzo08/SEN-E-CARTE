import crypto from "crypto";

export const SUPER_ADMIN_COOKIE_NAME = "senecarte_sa_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 heures

// Anti-brute-force léger par IP (en mémoire par instance)
const failedAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

function getExpectedPin(): string {
  // Priorité à SUPER_ADMIN_PIN (strictement serveur), rétrocompatible avec l'ancien nom
  return (
    process.env.SUPER_ADMIN_PIN ||
    process.env.NEXT_PUBLIC_SUPER_ADMIN_PIN ||
    "2026"
  ).trim();
}

function getSigningSecret(): string {
  return (
    process.env.SUPER_ADMIN_SESSION_SECRET ||
    process.env.CRON_SECRET ||
    `senecarte-sa-secret-${getExpectedPin()}`
  );
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPin(pinInput: string): boolean {
  const expected = getExpectedPin();
  return safeEqual((pinInput || "").trim(), expected);
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  return { allowed: true };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  failedAttempts.delete(ip);
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  if (!/^\d+$/.test(expStr) || !nonce || !sig) return false;

  const exp = Number(expStr);
  if (exp < Math.floor(Date.now() / 1000)) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${expStr}.${nonce}`)
    .digest("hex");

  return safeEqual(sig, expectedSig);
}

export function getCookieValueFromRequest(req: Request, name: string): string | null {
  const cookieHeader = req.headers.get("cookie");
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

export function isSuperAdminRequest(req: Request): boolean {
  const token = getCookieValueFromRequest(req, SUPER_ADMIN_COOKIE_NAME);
  return verifySessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    name: SUPER_ADMIN_COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
