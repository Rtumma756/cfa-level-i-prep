# Exam Prep regression checklist — manual + phone-test items

The automated suite (`node tests/regression/run.js`, via `npm test`)
covers the bank checks, hint gating, submit guard, countdown gating,
voice-append and Genie Talk-only rules, and the live smoke check. The
items below CANNOT be verified by an automated or desktop check. They
are PHONE-TEST items: run them on his phone after each fix that touches
the area, and never claim them verified without that test.

## PHONE-TEST (his phone only)

- [ ] **P-T1 — Mobile swipe on topic guides.** Narrow width (~390px):
  swipe between the 10 topic guides works; "Swipe on mobile, or use
  Next →" is accurate. (Known open item: never directly verified live.)
- [ ] **P-T2 — Voice answer capture on his phone.** "Answer by voice"
  in a drill: transcript appends to typed text, never wipes it; voice
  never scores. iOS Safari push-to-talk behaviour per AGENTS.md.
- [ ] **P-T3 — Genie Talk-only on his phone.** Genie speaks and
  listens; no typing box, no typing fallback; says so plainly when it
  cannot listen.
- [ ] **P-T4 — Timed mock on his phone.** No hint button visible
  anywhere in a timed mock or exam simulation; no answers until the
  clock stops.
- [ ] **P-T5 — Post-clock written scoring, seen live (Option D).**
  Finish a mock with a written answer unscored (and again by letting
  the clock expire): it routes to post-clock scoring, model answer
  hidden until the clock stops, never silently zero.
- [ ] **P-T6 — Adaptive drill, seen live.** Drill starts at the level
  matching the topic's mastery; steps up after two right, down after
  a miss; result shows the difficulty path.
- [ ] **P-T7 — Databricks mock-count agreement.** Dashboard "mocks
  taken" and ladder "attempted" agree after taking a Databricks mock.
  (FIXED Dec 4, 2026 — a 0% mock now reads as taken everywhere via
  lib/mock-progress.ts; suite pins it. Do not mark pass until he
  confirms on his phone: take a Databricks mock — any score, 0%
  included — and the dashboard count and the matching ladder rung
  must agree, never "Not attempted" after taking one.)
- [ ] **P-T8 — Local dates, first render, live banner, streak (Dec 4
  UAT fixes).** On his phone (America/Toronto): (1) take a mock in
  the evening (after 7pm) — mock history must show TODAY's date,
  never tomorrow's; (2) the streak must survive an evening mock (a
  2-day streak becomes 3, not 1); (3) first load shows "Loading your
  progress…" briefly, never a flash of zeros before stored progress
  appears; (4) the "Progress from a previous session" banner count
  rises as questions are answered, matching the dashboard; (5)
  re-missing the same questions shows "N missed more than once" in
  the notebook while the total counts distinct questions.
  (FIXED Dec 4, 2026 — residuals: (6) first load must show "Loading
  your progress…" in the LEFT SIDEBAR too, never 0% coverage / 0/100
  readiness or a 0/N guides badge before stored progress appears;
  (7) the banner must read "N questions answered in total across all
  five exams — bank, drills, mocks and quizzes, repeats counted" and
  must be at or above the sum of the five dashboard bank counts —
  on the Dec 4 UAT state it was 152 against a sum of 172, and after
  this fix a reload must heal it to 172 or higher. Do not mark pass
  until he confirms both on his phone.)
- [ ] **P-T9 — Stacked tables on his phone (Dec 5 benchmark fix).**
  At ~390px on his phone: (1) Study plan week list shows stacked
  week cards (Week 1 · Dec 5–11, 2026, focus, Study/Review/Mock
  badge, Mark done checkbox) — ticking one marks the week done and
  it stays ticked after reload; (2) Topic guides show stacked topic
  cards with weight, questions, hours, status and an Open guide
  button that opens the guide; (3) Training sites show stacked
  provider cards with price, best-for, questions, mocks and access
  all visible without swiping sideways; (4) Exam guide shows
  stacked window cards with the "Your window" badge on his chosen
  window; (5) Rules & formulas show stacked formula cards with the
  expression and note fully visible. No sideways scrolling anywhere
  on these screens. Do not mark pass until he confirms on his phone.

## DESKTOP MANUAL (after fixes touching these areas)

- [ ] **M-1 — Bank counts.** `npm test` prints CFA 150, CPA 90, CISM
  60, CISSP 120, Databricks 162, total 582, hints 582, 0 failures.
- [ ] **M-2 — Mastery gating.** A fresh guest sees "Not enough data
  yet" below 5 answers and a "Next session" direction at the weakest
  topic; dashboard and ladder agree on drills passed.
- [ ] **M-3 — Guest fresh start.** A new browser profile shows 0
  mocks, 0 readiness, no leftover progress.
- [ ] **M-4 — Simulation strictness (Option D).** CFA simulation:
  2 × 25 MCQs, 37:30/session, real 30-min break (cascade deadlines),
  no going back to Session 1, no pause; background/refresh resumes
  against the deadline, expiry while away auto-submits on return;
  warnings name blanks; sticky bar visible while scrolling.
- [ ] **M-5 — Resources card.** 5 official links only; no dump-site
  links anywhere on the page.
- [ ] **M-6 — Countdown.** Dashboard countdown matches the real days
  to the CFA window (May 11–17, 2027) and renders only after load
  (no hydration mismatch).
- [x] **M-7 — Page title.** Includes Databricks + Beta (fixed Dec 20, 2026).
- [ ] **M-8 — First render + live banner (desktop).** Reload with
  stored progress: the dashboard shows "Loading your progress…"
  first, never a flash of zeros; the LEFT SIDEBAR shows the same
  loading line, never 0% coverage / 0/100 readiness or a 0/N guides
  badge; the found-progress banner count rises as questions are
  answered in the same session, reads "answered in total across all
  five exams — bank, drills, mocks and quizzes, repeats counted",
  and is at or above the sum of the five dashboard bank counts
  (Dec 4 UAT state: 152 vs 172 before the fix — a reload must heal
  it to 172 or higher).
- [ ] **M-9 — 390px overflow gate (Dec 5 benchmark).**
  `node tests/regression/check-390px.js [base-url]` — the hero landing
  page at 390×844 plus all five exams × all thirteen views at
  390×844, no horizontal overflow, no clipped text, no element past
  the right edge — including the Training paths step-2 module list and
  lesson screen, reached by tapping through. Run it against the local
  production build before deploy and against the live site after.
  It SKIPs (exit 0) when playwright-core or a Chromium is missing;
  install the devDependency (`npm install`) for it to run as a hard
  gate. The source-level half lives in `run.js` (stacked-cards
  markers) and runs with `npm test`.
- [ ] **P-T11 — Hero landing page on his phone (Dec 6).** At ~390px on
  his phone: the root URL shows the hero (not the app dashboard) —
  headline "Study smarter. Pass sooner.", one-line value, proof
  numbers (5 exams, 582 questions, 37 modules, 94 lessons), How it
  works in 3 steps, feature cards, five exam cards, the "Free,
  always" note, and the closing CTA; "Launch app" opens the app at
  /app in one tap. Nothing clipped, nothing overflowing.
  (Automated half: run.js hero source + live checks and the
  check-390px.js hero overflow + CTA gates.)
- [ ] **P-T10 — Training paths on his phone (Dec 5).** At ~390px on
  his phone: (1) Training paths → choose a track — the track cards
  show modules, lessons, minutes and a % with no clipped labels;
  (2) open a lesson — Learn, key points and the worked example all
  read fully, swipe left/right moves to the next/previous lesson;
  (3) "Mark lesson complete" marks it done and the path % moves;
  (4) "Drill (5 questions)" starts a drill of that section, and
  "← Back to lesson" returns to the lesson; (5) "Continue where you
  left off" resumes the next incomplete lesson after a reload;
  (6) the dashboard "Continue training →" button opens the next
  incomplete lesson (Dec 5 fix round — it did nothing before);
  (7) on Practice & mock, the Databricks section dropdown shows the
  full name "Developing Code for Data Processing using Python and
  SQL" (Dec 5 fix round — it truncated to "...Python and SQ").
  (Automated half: run.js Training paths checks + check-390px.js
  paths-step2/paths-lesson overflow gates + check-training-continue.js
  dashboard-button click-through.)

- [ ] **P-T12 — Tiered mock timer on his phone (Option D, Dec 23
  2026).** (1) Timed mock: lock phone 3 min, unlock — clock honest;
  scroll to last question — sticky bar + warning visible; pause —
  questions hidden, Genie/view blocked; resume works. (2) Refresh
  mid-Full-mock — auto-resume with honest remaining. (3) Mis-tap
  Submit (blanks and all-answered) — confirmation saves the attempt.
  (4) CISM Timed reads 32:00, Databricks 40:00. Never claim verified
  without this phone test.

- [ ] **P-T13 — Pace-equalised Full mock / Simulation on his phone
  (Dec 24 2026, packet Option D).** (1) Databricks Full mock start:
  60 questions presented, 2:00:00 clock, sticky bar visible while
  scrolling; Simulation: 60 MCQs, 2:00:00. (2) CISM Full mock:
  60 questions, 1:36:00 clock (not 4:00:00). (3) Warnings seen at
  threshold with blanks named. (4) Lock phone mid-sitting, unlock —
  clock honest. Never claim verified without this phone test;
  real-phone lock/unlock remains unclaimed until then.
- [ ] **M-10 — Pace equalisation desktop (Dec 24 2026).** Each
  track: Full + Simulation presented count/composition and starting
  clock match the plan table (CFA 50/2×37:30 both, CPA section+TBS
  4:00:00 both, CISM 60/1:36:00 + 40/1:04:00, CISSP 120/3:00:00 +
  80/2:00:00, Databricks 60/2:00:00 both); legacy-seeded history
  keeps its best until the first equalised attempt, then best is
  v2-only and history labels pre-equalisation pace.
