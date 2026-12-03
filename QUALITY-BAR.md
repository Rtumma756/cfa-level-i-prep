# Exam Prep quality bar — the good aspects, kept

This file is the permanent record of what is good about Exam Prep (CFA
Level I + US CPA + CISM + CISSP + Databricks) and must never be lost to a
new fix. Every item is covered by the regression suite in
`tests/regression/`, and no fix or update ships unless the suite is green.
Last updated: Dec 3, 2026.

Live: https://cfa-level-i-prep.vercel.app
Repo: https://github.com/Rtumma756/cfa-level-i-prep
Note: `~/workspace/cfa-level-i-prep-databricks` is a git worktree of this
same repo (the Databricks track's working dir), not a separate repo — this
file covers it too.

## Standing rules (never drop)

1. **Original questions only, to the official syllabi.** No copied or
   dumped questions. The Resources card lists 5 official links only;
   dump sites are deliberately not linked.
2. **Hints are practice-only and must never leak the answer.** Idea
   hints appear on practice modes (drill / daily set / mixed) only.
   A timed mock or exam simulation shows NO hint button, no hints, no
   difficulty labels, no answers until the clock stops.
3. **Voice never scores.** "Answer by voice" (Gemini Live) appends the
   transcript to the answer box and never wipes typed text; voice input
   is capture only, scoring is always the learner's own self-score or
   the MCQ answer.
4. **Genie is Talk-only.** Voice, no typing, no typing fallback — on
   Exam Prep too. If it cannot listen, it says so plainly.
5. **Mastery by concept is the most valuable feature.** The app shows
   which concepts the learner has actually mastered — not just how many
   questions they completed — and directs the next study session at the
   weakest topic. (Assessment, Dec 2, 2026.)
6. **One shared source of truth for progress.** All progress indicators
   (dashboard, ladder, drills passed, mocks taken) must agree with each
   other. (Assessment "fix immediately", Dec 2 — see Known open items:
   one Databricks count still disagrees.)
7. **Honest labelling.** The 70% mock target is prep-provider guidance,
   not an official CFA Institute figure. The exam simulation says
   plainly that the real CFA exam is 180 questions while the simulation
   presents 50 MCQs from the app's bank. Prometric/tutorial/survey are
   not replicated and are not claimed to be.
8. **One engine, certification-specific content packs.** Expansion adds
   content packs to this app rather than separate apps per
   certification. (Assessment expansion direction, Dec 2 — build
   decision still pending his call.)
9. **Guest starts fresh.** Progress lives in browser localStorage with
   no identity, so a new guest sees zeroed progress — never another
   session's leftover mocks, readiness, or mastery.

## Proven good — question banks (never drop)

1. **582 original questions, all with hints, zero leakage.**
   Re-verified Dec 3, 2026 by running `node scripts/check-banks.js`:
   CFA 150, US CPA 90, CISM 60, CISSP 120, Databricks 162; 582/582
   with hints; 0 hint-leakage failures; no duplicate ids, no duplicate
   question text. Old bank 420 (280 MCQ + 140 free-text, 15 per
   section) expanded Nov 29, 2026.
2. **Databricks track — DONE + LIVE Dec 1, 2026:** Certified Data
   Engineer Professional, 60 MCQs, 120 min, US$200 + taxes, passing
   score not published, valid 2 years, 9 domains; bank 162 questions
   (117 MCQ + 45 free-text, 18 per domain), difficulty-tagged — the
   only bank that carries difficulty tags.
3. **Exam facts verified Nov 28, 2026:** 2027 syllabus, 10 topic
   guides, readiness vs 70% benchmark; CFA exam May 11–17, 2027,
   standard registration until Feb 10, 2027, fees US$1,140 early /
   US$1,490 standard.
4. **US CPA:** 30-month credit countdown, WA state panel.
   **CISSP:** new outline Apr 15, 2027 flagged. **48 lessons,**
   progressive test ladder across the tracks.

## Proven good — learning engine (never drop)

1. **All seven priorities done + live Dec 2, 2026** (assessment's
   wish-list, built in order): P1 concept mastery tracking with
   next-session direction, P2 spaced repetition (1/3/7-day re-tests;
   mastery held only if re-tests pass), P3 topic weakness analysis,
   P4 mistake notebook (what was missed, correct/model answer and why,
   grouped by topic/type/difficulty/times missed), P5 personalised
   study schedule + readiness forecasts, P6 exam-condition simulations,
   P7 adaptive question difficulty.
2. **Mastery is measured, not guessed.** Damped until 10 answers;
   "Not enough data yet" below 5 answers. Live check Dec 2: an Ethics
   drill moved mastery 60% → 83% and readiness 27 → 32.
3. **Adaptive drill (P7, live Dec 2).** Starts at the level matching
   the topic's damped mastery (80%+ Hard, 60–79% Medium, below Easy),
   one question at a time with answers locking, steps up after two
   right in a row, steps down after a miss; the result shows the
   difficulty path. Topics with <5 answers do not adapt — a standard
   5-question measuring drill runs first. Only the Databricks bank is
   difficulty-tagged; untagged questions are placed by the learner's
   own history on them (missed before → hard, right before → easy,
   never seen → medium). Unit suite 13/13, browser suite 42/42 at
   ship (Dec 2).
4. **Exam simulation (P6, live Dec 2).** CFA mirrors the real exam: 2
   sessions × 25 MCQs at 90s pace (37:30/session), optional 30-min
   break, no going back to Session 1. Other exams one sitting at real
   pace (CISM 96s, CISSP 90s, Databricks 120s; CPA whole section in
   one 4-hour sitting with TBS). Strict conditions: no hints, no
   difficulty labels, no answers until the clock stops, no pause,
   clock runs even on view switch, leaving/refreshing ends it.
5. **Full-mock scoring is honest.** A mock scores out of the questions
   attempted, not the whole bank — a perfect run can pass. (UAT
   blocker #1, fixed Dec 1.)
6. **Written answers are self-scored, never auto-marked wrong.**
   The written text stays visible with feedback against the key
   points. (UAT blocker #2, fixed Dec 1.)

## Proven good — Dec 2 blockers, fixed + live (never regress)

1. **Hydration #418 — countdown is client-side only.** The exam
   countdown renders only after the client has loaded (`loaded ?
   daysUntil(...)`, `app/page.tsx:1037`) and shows the correct count.
   Live check Dec 3: dashboard shows "136 study days to the exam".
2. **Full-mock submit guard.** The submit buttons stay disabled while
   any presented written answer is unscored — a mock cannot be
   submitted with unscored written answers. (`app/page.tsx:1387`.)
   Caveat: timer expiry still auto-submits whatever is there.

## Proven good — voice & Genie (never drop)

1. **Voice answer capture — DONE + PUSHED Nov 29, 2026** (Gemini
   Live "Answer by voice", on Exam Prep and Interview Prep):
   transcript appends, never wipes typed text, voice never scores.
2. **Genie Talk-only now live on Exam Prep too** (voice, no typing;
   `components/Genie.tsx`, `lib/genie.ts`).

## Proven good — live checks

1. **Live check Dec 3, 2026** (this rollout, fresh fetch of the live
   site): homepage returns 200, dashboard renders, concept-mastery
   gating ("Not enough data yet — 0 answered, 5 more to measure
   mastery"), next-session direction ("Next session: Ethical and
   Professional Standards"), and "136 study days to the exam".
2. **Daily calendar-check cron live** (exam dates / countdown
   watched daily).

## Known open items (recorded, NOT fixed here)

1. **Databricks mock-count inconsistency.** The Databricks dashboard
   says "1 mock taken" while the ladder says "Not attempted". The
   assessment (Dec 2) calls this the fix-immediately item: all progress
   indicators should use one shared source of truth. Fix/build
   decision pending his call — do not fix silently in a quality-bar
   pass.
2. **Page title still omits Databricks.** `app/layout.tsx:6`:
   "Exam Prep — CFA Level I, US CPA, CISM & CISSP". Databricks is a
   live fifth track but is not in the title.
3. **Timer expiry auto-submits.** The submit guard covers the buttons
   only; when the clock runs out, whatever is there is submitted.
   (Known caveat from the Dec 2 fix.)
4. **Mobile narrow-width swipe NOT directly verified live.** The
   topic guides say "Swipe on mobile, or use Next →" but no live
   phone check has confirmed the swipe. Needs his phone test.

## Process rule (user, Dec 3)

New fixes must never compromise the basics. Regression test cases run
after EACH fix or any update to hold the good aspects above. The suite
is the gate: no fix or update ships unless the regression suite is
green. Items that cannot be automated without his phone are marked
PHONE-TEST in `tests/regression/CHECKLIST.md` and are never claimed
verified by a desktop or automated check.
