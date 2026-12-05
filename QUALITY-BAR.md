# Exam Prep quality bar — the good aspects, kept

This file is the permanent record of what is good about Exam Prep (CFA
Level I + US CPA + CISM + CISSP + Databricks) and must never be lost to a
new fix. Every item is covered by the regression suite in
`tests/regression/`, and no fix or update ships unless the suite is green.
Last updated: Dec 4, 2026.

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
   other. Enforced by `lib/mock-progress.ts` (Dec 4 fix): attempted-ness
   always comes from the attempt count, never from whether the best
   score is above zero. And by `lib/progress-counts.ts` (Dec 4 UAT
   residuals): the dashboard counts DISTINCT bank questions per track
   while the banner counts TOTAL attempts across all five tracks,
   repeats included — two different quantities, and the total must
   never read below the distinct sum. A stored state whose counters
   predate the bank record is healed on load, each counter floored at
   its provable lower bound (never guessed upward).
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
10. **Dates are local, never UTC.** Every date the app records (mock
    dates, streak days, guide/topic completion dates, bite dates,
    first-pass date) is the user's local calendar date, via
    `lib/dates.ts`. `toISOString()` is UTC and must never be used to
    record a date: after 7pm EST it stamps tomorrow. The display side
    was already local (fmtDate, local-midnight day starts).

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
7. **Mock progress agrees everywhere — a 0% mock is still a mock
   taken (Dec 4 fix).** Root cause of the Databricks disagreement:
   the dashboard counted mock results (`mockExamsTaken`, length-based)
   while the ladder keyed attempted-ness off `best > 0`, so a mock
   taken and scored 0% read as "1 mock taken" on the dashboard and
   "Not attempted" on every ladder rung. The dashboard was right; the
   ladder conflated "best score 0" with "never attempted". Fix:
   `lib/mock-progress.ts` is now the one derivation for dashboard
   tally, ladder statuses, best-mock tile, readiness breakdown and
   Genie — attempted-ness from the attempt count, best scores only
   for display and readiness/pass thresholds. A 0% mock shows
   "Best 0%" (taken, scored zero) and still gives zero readiness
   credit. Same code serves all five tracks, so the fix covers CFA,
   CPA, CISM, CISSP and Databricks together. Regression suite pins
   it: no-mock, 0% timed/full/external, mixed-only, mixed 0% and
   multi-mock fixtures, plus wiring checks that no `best > 0`
   attempted-gating remains.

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

1. **Page title still omits Databricks.** `app/layout.tsx:6`:
   "Exam Prep — CFA Level I, US CPA, CISM & CISSP". Databricks is a
   live fifth track but is not in the title.
2. **Timer expiry auto-submits.** The submit guard covers the buttons
   only; when the clock runs out, whatever is there is submitted.
   (Known caveat from the Dec 2 fix.)
3. **Mobile narrow-width swipe NOT directly verified live.** The
   topic guides say "Swipe on mobile, or use Next →" but no live
   phone check has confirmed the swipe. Needs his phone test.

## Fixed (was a known open item)

1. **Databricks mock-count inconsistency — FIXED Dec 4, 2026.**
   The dashboard said "1 mock taken" while the ladder said "Not
   attempted": a mock taken and scored 0% counted as taken by the
   dashboard but read as unattempted by the ladder's `best > 0`
   checks. Fixed at the data level with `lib/mock-progress.ts` as
   the one shared derivation; see proven-good learning-engine item 7.
   Phone confirmation still owed (CHECKLIST P-T7).
2. **Dec 4 UAT side-observations — FIXED Dec 4, 2026** (live UAT
   7:27–7:31pm EST, all four fixed at the data/render level, suite
   24 → 37):
   - **First render showed false zeros.** The dashboard's numbers
     come from localStorage, read after mount — before `loaded` the
     SSR/default state is all zeros, and on a slow first load that
     flash sat on screen looking like lost progress. Fix: the
     dashboard renders a "Loading your progress…" card until
     `loaded`; stored progress then appears. A genuinely fresh guest
     still sees zeros afterwards (standing rule 9).
   - **Dates recorded in UTC.** A mock taken Fri Dec 4 at 7:29pm EST
     showed in mock history as 2026-12-05. All 12 recording sites
     (`toISOString().slice(0, 10)`) now go through `lib/dates.ts`
     (local calendar date). The study plan's "Dec 5, 2026 review"
     was NOT this bug: the plan starts tomorrow by design and its
     day starts are local midnights, so a Dec 5 review day after a
     Dec 4 mock is correct.
   - **Streak reset 2 → 1 on an evening mock.** Same UTC cause:
     Dec 4 evening stamped as Dec 5, so Dec 3's streak day was no
     longer "yesterday". Fixed with the local dates — the same
     history now extends the streak to 3. Streak logic lives in
     `lib/dates.ts` (`nextStreak`) and is pinned by the suite.
   - **"132 questions answered" banner went stale.** It was a
     load-time snapshot while the dashboard reads live state. The
     banner is now a flag only; its counts derive live from the
     same `root` record as the dashboard.
   - **Mistake notebook "stayed at 20" — NOT a bug, no change.**
     The notebook counts DISTINCT questions answered wrong; the
     Dec 4 mock re-tested the oldest wrong questions (rotation:
     unseen, then wrong, then least-recently-seen), so the total
     correctly stayed 20 while "missed more than once" rose to 20
     — the header already shows that line. The suite pins both
     branches (new wrong → total rises; same re-missed → total
     holds, multiMiss rises) and the rotation order.
   Phone confirmation still owed (CHECKLIST P-T8).
3. **Dec 4 UAT residuals: sidebar zeros + banner 20 below the
   dashboard sum — FIXED Dec 4, 2026** (live UAT 7:46–7:48pm EST,
   suite 38 → 49):
   - **Sidebar flashed zeros on first load.** The dashboard had the
     `loaded` gate but the sidebar did not: its Coverage / Readiness
     card showed 0% / 0/100 and the guides badge showed 0/N before
     stored progress arrived. Fix: the sidebar card and the guides
     badge wait for `loaded` the same way, showing "Loading your
     progress…". A genuinely fresh guest still sees zeros afterwards
     (standing rule 9).
   - **Banner sat exactly 20 below the dashboard sum.** Before a
     20-question Databricks timed mock the banner said "152 questions
     answered" while the five dashboard bank counts summed to 172
     (Databricks 45 + CFA 41 + CPA 42 + CISM 34 + CISSP 10); after
     the mock both rose by exactly 20 (172 vs 192). Root cause, read
     from the code: the two numbers count different things — the
     dashboard counts DISTINCT bank questions per track, the banner
     counts TOTAL attempts across all five tracks, repeats included —
     and the write paths keep total attempts >= distinct, so a banner
     below the sum can only be a stored state whose counters predate
     the bank record (attemptsAnswered was seeded from
     practiceAnswered when it arrived, and new answers move both
     counters together, so a legacy gap never closes on its own).
     Fix at the data level with `lib/progress-counts.ts`:
     `reconcileExamCounters` heals stored counters on load, each
     floored at its provable lower bound (distinct bank count, then
     attempts at that count — never guessed upward), and the banner
     label now says what it counts ("answered in total across all
     five exams — bank, drills, mocks and quizzes, repeats
     counted"). The exact historical cause of the 20 (which track
     held the deficit) is not recoverable from the code — the
     per-track split of the stored 152 was never recorded — but the
     repair is provable from the stored bank record itself, and the
     suite pins the UAT sums (152 pre-heal → 172 healed).
   Phone confirmation still owed (CHECKLIST P-T8, items 6–7).

## Process rule (user, Dec 3)

New fixes must never compromise the basics. Regression test cases run
after EACH fix or any update to hold the good aspects above. The suite
is the gate: no fix or update ships unless the regression suite is
green. Items that cannot be automated without his phone are marked
PHONE-TEST in `tests/regression/CHECKLIST.md` and are never claimed
verified by a desktop or automated check.
