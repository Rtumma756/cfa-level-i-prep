# CFA Level I Prep

Standalone Next.js app for Vercel deployment — a CFA Level I exam guide and
preparation app: journey roadmap, study plan, topic guides with 2027 weights,
30 original practice questions, a timed 20-question mock at the real
90-seconds-per-question pace, flashcards with spaced review, a readiness score,
an exam guide, and a formula sheet.

- Stack: Next.js 16 + React 19 + TypeScript strict + Bootstrap 5.3.8
- All progress saves in browser localStorage — no backend, no account.
- Exam facts verified Nov 28, 2026 — confirm against CFA Institute
  (cfainstitute.org) before registering. The 70% mock target is prep-provider
  guidance, not an official CFA Institute figure.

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

Import the repo into Vercel (Next.js preset). No environment variables needed.
