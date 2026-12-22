# Exam Prep audit — 2026-12-21

Scope: Preview only, no promotion. Base production `58e15c5`, branch `exam-prep-audit-fix-20261221`.

Fixed:
- `middleware.ts`: CSP (frame-ancestors/object-src none, connect-src self + Gemini Live), X-Frame DENY, nosniff, Referrer, Permissions (mic self only), COOP/CORP, HSTS on all routes.
- CSRF: cross-site Origin/Sec-Fetch-Site mutating `/api/*` POSTs → 403 (guest Genie token/TTS quota protection).
- Body cap: declared Content-Length >64 KiB → 413.
- `next.config.ts`: `poweredByHeader: false`.
- CSS: ≥44px touch targets, `overflow-x: clip`, media max-width.
- Beta labels already present (landing/app/title) — verified, unchanged. Zero question-bank/calculation diff.

Builder evidence:
- Tests 87/87 (83 prior + 4 audit checks), typecheck clean, build green.
- Local prod probes: `/` 200 with full headers; cross-site TTS POST 403; oversize 413; same-origin TTS 503 not_configured (no local key, expected).

Residuals: CSP unsafe-inline (theme script/Next), declared-length-only body cap, guest Genie quota unauthenticated (rate limit upstream only), mock timer auto-submit decision still owed, real phone/touch/voice unclaimed.
