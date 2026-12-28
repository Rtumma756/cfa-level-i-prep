import { NextResponse, type NextRequest } from "next/server";

// Audit 2026-12-21: security headers + CSRF/body-cap guard for mutating APIs.
// Genie token/TTS routes are guest (no account), so cross-site POSTs must not
// be able to burn the free-tier quota from another origin.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://generativelanguage.googleapis.com wss://generativelanguage.googleapis.com",
  "media-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const MAX_BODY_BYTES = 64 * 1024;

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/api/") && req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    const fetchSite = req.headers.get("sec-fetch-site");
    let crossSite = fetchSite === "cross-site";
    if (origin && host) {
      try {
        if (new URL(origin).host !== host) crossSite = true;
      } catch {
        crossSite = true;
      }
    }
    if (crossSite) {
      return NextResponse.json({ error: "forbidden", reason: "cross_site" }, { status: 403 });
    }
    const len = Number(req.headers.get("content-length") ?? 0);
    if (Number.isFinite(len) && len > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
    }
  }
  const res = NextResponse.next();
  res.headers.set("Content-Security-Policy", CSP);
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), geolocation=(), payment=(), microphone=(self), usb=(), bluetooth=(), serial=(), midi=(), display-capture=()");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  // API routes are only the Genie token/TTS quota routes: ephemeral-token
  // and audio responses must never be stored by a browser/shared cache
  // (platform default was Cache-Control: public, max-age=0). Pages unchanged.
  if (pathname.startsWith("/api/")) res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
