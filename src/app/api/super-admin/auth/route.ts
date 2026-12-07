import { NextResponse } from "next/server";
import {
  SUPER_ADMIN_COOKIE_NAME,
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  getSessionCookieOptions,
  isSuperAdminRequest,
  recordFailedLogin,
  verifyAdminPin,
} from "@/lib/superAdminAuth";

export const dynamic = "force-dynamic";

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function GET(req: Request) {
  return NextResponse.json({
    authenticated: isSuperAdminRequest(req),
  });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Trop de tentatives. Réessayez dans ${Math.ceil((rate.retryAfterSec || 60) / 60)} minute(s).`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as { pin?: string };
    const pin = String(body.pin || "");

    if (!verifyAdminPin(pin)) {
      recordFailedLogin(ip);
      return NextResponse.json(
        { ok: false, error: "Code PIN incorrect. Veuillez réessayer." },
        { status: 401 }
      );
    }

    clearFailedLogins(ip);
    const token = createSessionToken();
    const res = NextResponse.json({ ok: true, authenticated: true });
    res.cookies.set({
      ...getSessionCookieOptions(),
      value: token,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erreur lors de la vérification du code PIN." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set({
    name: SUPER_ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
