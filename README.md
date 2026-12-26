# Exam Prep (Beta)

Standalone Next.js app for Vercel deployment — a Beta exam guide and
preparation app for five tracks: CFA Level I, US CPA, CISM, CISSP and
Databricks Data Engineer Professional. Journey roadmap, study plan, topic
guides, 582 original practice questions across the five banks (CFA 150,
US CPA 90, CISM 60, CISSP 120, Databricks 162 — as of Dec 25, 2026; the
landing page derives its counts from the banks), timed mocks at each
exam's real pace, flashcards with spaced review, a readiness score, an
exam guide, and a formula sheet.

- Stack: Next.js 16 + React 19 + TypeScript strict + Bootstrap 5.3.8
- All progress saves in browser localStorage — no backend, no account.
- Exam facts verified Nov 28, 2026 (Databricks Nov 30, 2026) — confirm
  against the official body for your track before registering. The 70%
  mock target is prep-provider guidance, not an official figure.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm start
```

## Deploy

Import the repo into Vercel (Next.js preset). Core study features need no
environment variables; the optional Genie voice helper uses `GEMINI_API_KEY`
(server-side only) and degrades gracefully when it is unset.
