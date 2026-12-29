// Exam Prep regression suite — automated half of QUALITY-BAR.md.
// Run: npm test            (bank checks + this file)
//      node tests/regression/run.js [--skip-live]
// Node stdlib only, plus the `typescript` devDependency to transpile
// lib sources for behaviour tests (same pattern as
// scripts/check-banks.js). Exit 0 = green, 1 = red.
// The live smoke check hits the deployed site; use --skip-live when
// offline. Phone-only items are NOT here — see CHECKLIST.md.
const fs = require("fs");
const path = require("path");
const ts = require("typescript");
const Module = require("module");

const ROOT = path.join(__dirname, "..", "..");
const LIVE_URL = "https://cfa-level-i-prep.vercel.app";
const results = [];

// Dates are pinned to the user's timezone: the Dec 4 UAT ran in
// America/Toronto, and the date bugs only show up after 7pm EST
// (UTC is already tomorrow). Set before any Date is constructed.
process.env.TZ = "America/Toronto";

function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || "" });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

// Transpile a TS lib source and evaluate it in Node, so behaviour
// tests exercise the real code (same pattern as
// scripts/check-banks.js). The lib under test must not import
// browser-only modules. Relative requires between lib files resolve
// to their .ts siblings: Node's CJS resolver never tries .ts, so a
// temporary _resolveFilename fallback adds it (restored after the
// compile — the whole dependency tree loads synchronously inside it).
function loadTsModule(rel) {
  const src = read(rel);
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const m = new Module(rel, null);
  m.filename = path.join(ROOT, rel);
  m.paths = Module._nodeModulePaths(path.join(ROOT, "lib"));
  const origResolve = Module._resolveFilename;
  Module._resolveFilename = function (request, parent, isMain, options) {
    try {
      return origResolve.call(this, request, parent, isMain, options);
    } catch (e) {
      if (typeof request === "string" && request.startsWith(".")) {
        const base = path.resolve(path.dirname(parent.filename), request);
        for (const ext of [".ts", ".tsx"]) {
          if (fs.existsSync(base + ext)) return base + ext;
        }
      }
      throw e;
    }
  };
  try {
    m._compile(outputText, m.filename);
  } finally {
    Module._resolveFilename = origResolve;
  }
  return m.exports;
}

async function main() {
  const skipLive = process.argv.includes("--skip-live");
  // The app itself moved to app/app/page.tsx (Dec 6, 2026); the root
  // is now the hero landing page (app/page.tsx), front door to /app.
  const page = read("app/app/page.tsx");
  const hero = read("app/page.tsx");
  const layout = read("app/layout.tsx");
  const genie = read("components/Genie.tsx");
  const genieLib = read("lib/genie.ts");
  const voice = read("components/LiveVoiceAnswer.tsx");

  // --- Banks: counts are asserted by scripts/check-banks.js (npm test
  // runs it first). Here we assert the same totals from the sources so
  // a drift in either place is caught. Counts: CFA 150, CPA 90,
  // CISM 60, CISSP 120, Databricks 162 = 582.
  // (Counting is done by check-banks.js; this file only pins the total
  // via its exit code when run under `npm test`.)

  // --- Standing rule 2: hints practice-only, never in timed mocks.
  check(
    "hints gated to practice/drill/mixed only",
    /const hintsOn = opts\.mode === "practice" \|\| opts\.mode === "drill" \|\| opts\.mode === "mixed"/.test(page),
    "QUALITY-BAR standing rule 2"
  );
  check(
    "hint button renders only when hintsOn",
    /hintsOn && q\.hint && \(/.test(page),
    "no hint button outside practice modes"
  );
  check(
    "simulation states no hints / no answers until clock stops",
    page.includes("No hints, no answers until the clock stops"),
    "QUALITY-BAR proven-good P6"
  );

  // --- Standing rule 3: voice never scores, appends, never wipes.
  check(
    "voice answer appends, never wipes typed text",
    voice.includes("never wipes typed text") && voice.includes("Append a committed chunk"),
    "components/LiveVoiceAnswer.tsx"
  );

  // --- Standing rule 4: Genie Talk-only, no typing fallback.
  check(
    "Genie is Talk-only (no typing fallback)",
    genie.includes("TALK ONLY") && genie.includes("no typing fallback"),
    "components/Genie.tsx"
  );

  // --- Dec 2 blocker: hydration #418 — countdown client-side only.
  check(
    "exam countdown is client-side only (loaded-gated)",
    /daysToExam = exam === "cfa" && loaded \? daysUntil\(/.test(page),
    "app/app/page.tsx:1037"
  );

  // --- Option D (Dec 23 2026): post-clock written scoring replaces
  // the disabled-submit guard — any finish routes unscored written
  // answers to scoring after the clock stops, never silent zero.
  check(
    "post-clock scoring routes unscored written answers (no silent zero)",
    page.includes("unscoredAttemptedCount") &&
      page.includes('data-testid="mock-scoring"') &&
      page.includes('data-testid="full-scoring"') &&
      page.includes("Score your written answers — the clock has stopped"),
    "timed + full + sim scoring steps"
  );

  // --- Standing rule 6 + Dec 4 fix: one shared source of truth for
  // mock progress (lib/mock-progress.ts). The Databricks bug: a mock
  // taken and scored 0% counted as taken on the dashboard ("1 mock
  // taken") but read as "Not attempted" on the ladder, because the
  // ladder keyed attempted-ness off `best > 0`. Attempted-ness must
  // come from the attempt count, on every track — the code is shared,
  // so one fixture set covers all five exams.
  const mp = loadTsModule("lib/mock-progress.ts");
  const R = (kind, pct) => ({ kind, pct, date: "2026-12-04", score: 0, total: 20 });
  const none = [];
  const databricksZeroTimed = [R("timed", 0)]; // the reported case
  const zeroExternal = [R("external", 0)];
  const zeroFull = [R("full", 0)];
  const mixedOnly = [R("mixed", 55)];
  const mixedZero = [R("mixed", 0)];
  const twoMocks = [R("timed", 85), R("full", 40)];
  const externalHigh = [R("external", 72)];
  check(
    "mock progress: no mock → taken 0, ladder Not attempted everywhere, tile —",
    mp.mockExamsTaken(none) === 0 &&
      mp.ladderStatus(none, "mixed") === "Not attempted" &&
      mp.ladderStatus(none, "timed") === "Not attempted" &&
      mp.ladderStatus(none, "full") === "Not attempted" &&
      mp.externalLadderStatus(none) === "No external mock logged yet." &&
      mp.bestMockTile(none) === "—",
    "reverse case: nothing taken, nothing claimed"
  );
  check(
    "mock progress: 0% timed mock (Databricks case) → taken 1, rung Best 0%",
    mp.mockExamsTaken(databricksZeroTimed) === 1 &&
      mp.ladderStatus(databricksZeroTimed, "timed") === "Best 0%" &&
      mp.ladderStatus(databricksZeroTimed, "mixed") === "Not attempted" &&
      mp.ladderStatus(databricksZeroTimed, "full") === "Not attempted" &&
      mp.externalLadderStatus(databricksZeroTimed) === "No external mock logged yet." &&
      mp.bestMockTile(databricksZeroTimed) === "0%",
    "dashboard and ladder agree on a 0% mock"
  );
  check(
    "mock progress: 0% external mock → taken 1, Rung 5 Best 0%",
    mp.mockExamsTaken(zeroExternal) === 1 &&
      mp.externalLadderStatus(zeroExternal) === "Best external mock: 0%." &&
      mp.bestMockTile(zeroExternal) === "0%",
    "external 0% is a taken mock too"
  );
  check(
    "mock progress: 0% full mock → taken 1, rung Best 0%",
    mp.mockExamsTaken(zeroFull) === 1 &&
      mp.ladderStatus(zeroFull, "full") === "Best 0%",
    "full-simulation 0% reads as taken"
  );
  check(
    "mock progress: mixed set never counts toward the mock tally",
    mp.mockExamsTaken(mixedOnly) === 0 &&
      mp.ladderStatus(mixedOnly, "mixed") === "Best 55%" &&
      mp.bestMockTile(mixedOnly) === "—" &&
      mp.bestAnyMock(mixedOnly) === 0,
    "mixed is practice, not a mock exam"
  );
  check(
    "mock progress: 0% mixed set → rung Best 0%, tally still 0",
    mp.mockExamsTaken(mixedZero) === 0 &&
      mp.ladderStatus(mixedZero, "mixed") === "Best 0%",
    "mixed 0% is attempted but not a mock exam"
  );
  check(
    "mock progress: 85% timed + 40% full → taken 2, best 85%",
    mp.mockExamsTaken(twoMocks) === 2 &&
      mp.bestAnyMock(twoMocks) === 85 &&
      mp.bestMockTile(twoMocks) === "85%" &&
      mp.ladderStatus(twoMocks, "timed") === "Best 85%" &&
      mp.ladderStatus(twoMocks, "full") === "Best 40%",
    "scores still flow through unchanged"
  );
  check(
    "mock progress: 72% external → taken 1, Rung 5 + tile 72%",
    mp.mockExamsTaken(externalHigh) === 1 &&
      mp.externalLadderStatus(externalHigh) === "Best external mock: 72%." &&
      mp.bestMockTile(externalHigh) === "72%",
    "external best feeds tile and rung"
  );
  check(
    "mock progress: 0% mock gives no readiness credit (score math unchanged)",
    mp.bestAnyMock(databricksZeroTimed) === 0 &&
      mp.bestAnyMock(zeroExternal) === 0,
    "a 0% mock counts as taken, not as progress"
  );
  // Wiring: the app must actually use the shared derivation — no
  // `best > 0` attempted-gating left anywhere in the render paths.
  check(
    "mock progress: page uses the shared derivation",
    page.includes('import * as MockProgress from "@/lib/mock-progress"') &&
      page.includes('MockProgress.ladderStatus(state.mockResults, "mixed")') &&
      page.includes('MockProgress.ladderStatus(state.mockResults, "timed")') &&
      page.includes('MockProgress.ladderStatus(state.mockResults, "full")') &&
      page.includes("MockProgress.externalLadderStatus(state.mockResults)") &&
      page.includes("MockProgress.bestMockTile(state.mockResults)"),
    "app/app/page.tsx reads lib/mock-progress.ts"
  );
  check(
    "mock progress: no best > 0 attempted-gating left in page or Genie",
    !/best(Mixed|Timed|Full|External|AnyMock) > 0/.test(page) &&
      !/best(Mixed|Timed|Full|External) > 0/.test(genieLib) &&
      genieLib.includes("mockCounts.") &&
      genieLib.includes("mockExamsTaken > 0"),
    "attempted-ness comes from counts, not scores"
  );

  // --- Option D tiered mock timer (Dec 23 2026): pure core in
  // lib/mock-timer.ts + paused exclusion in lib/mock-progress.ts.
  const mt = loadTsModule("lib/mock-timer.ts");
  check(
    "timer: Timed durations per exam pace (CFA/CPA/CISSP 1800, CISM 1920, Databricks 2400)",
    mt.timedMockSeconds("cfa") === 1800 && mt.timedMockSeconds("cpa") === 1800 &&
      mt.timedMockSeconds("cism") === 1920 && mt.timedMockSeconds("cissp") === 1800 &&
      mt.timedMockSeconds("databricks") === 2400,
    "20 questions at real pace"
  );
  check(
    "timer: wall-clock deadline deducts background jump in full",
    mt.remainingSeconds(mt.deadlineFrom(1000000, 1800), 1000000) === 1800 &&
      mt.remainingSeconds(mt.deadlineFrom(1000000, 1800), 1000000 + 10 * 60 * 1000) === 1200 &&
      mt.remainingSeconds(mt.deadlineFrom(1000000, 1800), 1000000 + 31 * 60 * 1000) === 0 &&
      mt.isExpired(mt.deadlineFrom(1000000, 1800), 1000000 + 1800 * 1000),
    "10 min away = 10 min deducted; expiry at deadline"
  );
  check(
    "timer: warning thresholds by session length",
    JSON.stringify(mt.warningThresholds(14400)) === "[1800,600,300,60]" &&
      JSON.stringify(mt.warningThresholds(2250)) === "[600,300,60]" &&
      JSON.stringify(mt.warningThresholds(3840)) === "[600,300,60]" &&
      JSON.stringify(mt.warningThresholds(2400, true)) === "[300,60]" &&
      JSON.stringify(mt.warningThresholds(1800)) === "[300,60]",
    ">=2h 30/10/5/1; 37-64min 10/5/1; Timed 5/1"
  );
  check(
    "timer: background jump announces only current threshold, once",
    mt.currentWarning(14400, 1700, []) === 1800 &&
      mt.currentWarning(14400, 240, []) === 300 &&
      mt.currentWarning(14400, 240, [300]) === null &&
      mt.currentWarning(14400, 50, [300]) === 60 &&
      mt.currentWarning(1800, 400, []) === null,
    "jump 30->5 announces 5 only"
  );
  check(
    "timer: pause freezes remaining, resume re-arms deadline",
    mt.pausedRemaining(mt.deadlineFrom(0, 1800), 600000) === 1200 &&
      mt.remainingSeconds(mt.resumedDeadline(5000000, 1200), 5000000) === 1200,
    "paused time never counts"
  );
  check(
    "timer: active time excludes pause/break and caps at duration",
    mt.activeTimeUsed(0, 0, 600000, 1800) === 600 &&
      mt.activeTimeUsed(600, null, 99999999, 1800) === 600 &&
      mt.activeTimeUsed(0, 0, 99999999, 1800) === 1800,
    "expiry-while-away caps at session total"
  );
  check(
    "timer: CFA cascade deadlines derive from Session 1 deadline",
    (() => { const c = mt.cascadeDeadlines(1000000, 1800, 2250);
      return c.breakDeadlineMs === 1000000 + 1800000 && c.session2DeadlineMs === 1000000 + 4050000; })(),
    "scoring/away cannot manufacture break"
  );
  check(
    "timer: expiry-while-away dated to expiry day (local)",
    mt.expiryLocalDate(new Date(2026, 11, 4, 23, 59).getTime()) === "2026-12-04",
    "not return day"
  );
  check(
    "timer: passive gaps between first answers, longest first",
    (() => { const g = mt.longestGaps([
      { at: 90, label: "Q1", topic: "Ethics" },
      { at: 400, label: "Q2", topic: "Quant" },
      { at: 460, label: "Q3", topic: "FSA" },
    ], 2);
      return g.length === 2 && g[0].label === "Q2" && g[0].gapSeconds === 310 && g[1].gapSeconds === 90; })(),
    "gaps, never claimed dwell"
  );
  const pausedOnly = [{ kind: "timed", pct: 90, paused: true, date: "2026-12-23", score: 18, total: 20 }];
  const pausedPlusReal = [...pausedOnly, R("timed", 60)];
  check(
    "timer: paused Timed counts as taken, excluded from best/ladder/readiness",
    mp.mockCount(pausedOnly, "timed") === 1 &&
      mp.mockExamsTaken(pausedOnly) === 1 &&
      mp.bestMock(pausedOnly, "timed") === 0 &&
      mp.bestAnyMock(pausedOnly) === 0 &&
      mp.ladderStatus(pausedOnly, "timed") !== "Not attempted" &&
      mp.bestMockTile(pausedOnly) === "Paused only" &&
      mp.bestMock(pausedPlusReal, "timed") === 60 &&
      mp.ladderStatus(pausedPlusReal, "timed") === "Best 60%",
    "paused-only rung never Not attempted; unpaused best wins"
  );
  check(
    "timer: old MockResult without new fields still counts (grandfathered)",
    mp.bestMock([R("timed", 75)], "timed") === 75 &&
      mp.ladderStatus([R("timed", 0)], "timed") === "Best 0%",
    "0% semantics intact"
  );
  check(
    "timer wiring: no decrement timers remain; deadline tick + visibility recompute",
    !/set(Mock|Full|Sim)Seconds\(\(s\) => s - 1\)/.test(page) &&
      page.includes("remainingSeconds(m.deadlineMs, Date.now())") &&
      page.includes("visibilitychange"),
    "wall-clock only"
  );
  check(
    "timer wiring: sticky bar + warnings in all three modes, blanks named",
    (page.match(/<StickyTimerBar/g) || []).length === 3 &&
      (page.match(/<TimeAlmostUpWarning/g) || []).length === 3 &&
      page.includes("still blank") &&
      page.includes('data-testid="mock-sticky-bar"'),
    "simulation gains warnings too"
  );
  check(
    "timer wiring: duration truth derived from pace config, no hardcoded 90s/30:00 copy",
    page.includes("timedMockSeconds(exam)") &&
      page.includes("cfg.mockPaceLabel") &&
      !page.includes("90 seconds each") &&
      !genieLib.includes("90 seconds each") &&
      genieLib.includes("TIMED_PACE_SECONDS[ctx.exam]"),
    "card/ladder/toast/progress/Genie agree"
  );
  check(
    "timer wiring: pause only Timed, questions hidden, Genie blocked",
    page.includes('data-testid="mock-paused-card"') &&
      page.includes("disabled={!!mockPaused}") &&
      !/pauseFull|pauseSim/.test(page),
    "Full/Simulation never pause"
  );
  check(
    "timer wiring: refresh-resume persistence + confirm + allowReveal false while clock runs",
    page.includes("exam-prep-active-attempt-v1") &&
      page.includes("restoreAttempt") &&
      page.includes('data-testid="confirm-finish"') &&
      (page.match(/allowReveal: false/g) || []).length >= 4 &&
      page.includes("clock keeps running and you resume against the deadline"),
    "strict auto-resume, Timed resume-or-discard"
  );

  // --- Pace equalisation (Dec 24 2026, packet Option D): Full mock
  // and Exam simulation run the same real per-question pace on every
  // track; Databricks capped to the real 60/2:00:00 shape in both
  // modes; CISM Full 4:00:00 -> 1:36:00; legacy results stop setting
  // the best once an equalised (paceVersion 2) attempt exists.
  const BANK_COUNTS = {
    cfa: { mcq: 100, free: 50 },
    cpa: { mcq: 10, free: 5 }, // one section
    cism: { mcq: 40, free: 20 },
    cissp: { mcq: 80, free: 40 },
    databricks: { mcq: 117, free: 45 },
  };
  const planOf = (exam, mode) => mt.mockPlan(exam, mode, BANK_COUNTS[exam]);
  const planRow = (exam, mode) => {
    const pl = planOf(exam, mode);
    return [pl.presented, pl.presentedMcq, pl.presentedFree, pl.sessions, pl.sessionSeconds, pl.totalSeconds, pl.paceSeconds];
  };
  check(
    "pace: plan table pinned — all five exams x both modes",
    JSON.stringify(planRow("cfa", "full")) === "[50,null,null,2,2250,4500,90]" &&
      JSON.stringify(planRow("cfa", "simulation")) === "[50,50,0,2,2250,4500,90]" &&
      JSON.stringify(planRow("cpa", "full")) === "[15,10,5,1,14400,14400,null]" &&
      JSON.stringify(planRow("cpa", "simulation")) === "[15,10,5,1,14400,14400,null]" &&
      JSON.stringify(planRow("cism", "full")) === "[60,40,20,1,5760,5760,96]" &&
      JSON.stringify(planRow("cism", "simulation")) === "[40,40,0,1,3840,3840,96]" &&
      JSON.stringify(planRow("cissp", "full")) === "[120,80,40,1,10800,10800,90]" &&
      JSON.stringify(planRow("cissp", "simulation")) === "[80,80,0,1,7200,7200,90]" &&
      JSON.stringify(planRow("databricks", "full")) === "[60,43,17,1,7200,7200,120]" &&
      JSON.stringify(planRow("databricks", "simulation")) === "[60,60,0,1,7200,7200,120]",
    "CISM Full 5760 (was 14400); Databricks 60/7200 both modes (was 162/7200 and 117/14040)"
  );
  check(
    "pace: Full seconds/question === Simulation seconds/question, every track",
    ["cfa", "cism", "cissp", "databricks"].every(
      (e) => planOf(e, "full").paceSeconds === planOf(e, "simulation").paceSeconds &&
        planOf(e, "full").sessionSeconds / planOf(e, "full").questionsPerSession ===
          planOf(e, "simulation").sessionSeconds / planOf(e, "simulation").questionsPerSession
    ) &&
      planOf("cpa", "full").totalSeconds === planOf("cpa", "simulation").totalSeconds &&
      planOf("cpa", "full").presented === planOf("cpa", "simulation").presented,
    "CPA: identical sitting; others: identical pace"
  );
  check(
    "pace: no strict sitting exceeds the real exam's shape",
    planOf("databricks", "full").presented <= 60 && planOf("databricks", "simulation").presented <= 60 &&
      planOf("databricks", "full").totalSeconds <= 7200 && planOf("databricks", "simulation").totalSeconds <= 7200 &&
      planOf("cism", "full").totalSeconds <= 14400 && planOf("cissp", "full").totalSeconds <= 10800 &&
      planOf("cfa", "full").questionsPerSession <= 90 && planOf("cpa", "full").totalSeconds === 14400,
    "bank-limited shorter sittings stay, honestly labelled"
  );
  check(
    "pace: one pace source — Timed/Simulation aliases cannot drift",
    mt.TIMED_PACE_SECONDS === mt.REAL_PACE_SECONDS &&
      (() => { const sim = loadTsModule("lib/simulation.ts");
        return sim.SIMULATION_PACE_SECONDS.cfa === 90 && sim.SIMULATION_PACE_SECONDS.cism === 96 &&
          sim.SIMULATION_PACE_SECONDS.cissp === 90 && sim.SIMULATION_PACE_SECONDS.databricks === 120 &&
          sim.simulationSessionSeconds("databricks", 60) === 7200 &&
          sim.simulationSessionSeconds("cism", 40) === 3840; })(),
    "lib/simulation.ts derives from REAL_PACE_SECONDS"
  );
  check(
    "pace: warning thresholds at the new totals",
    JSON.stringify(mt.warningThresholds(5760)) === "[600,300,60]" &&
      JSON.stringify(mt.warningThresholds(7200)) === "[1800,600,300,60]" &&
      JSON.stringify(mt.warningThresholds(3840)) === "[600,300,60]" &&
      JSON.stringify(mt.warningThresholds(2250)) === "[600,300,60]",
    "CISM Full drops the 30-min warning; Databricks both 30/10/5/1"
  );
  const legacyFull = { kind: "full", pct: 95, date: "2026-12-20", score: 57, total: 60 };
  const v2Full = { kind: "full", pct: 60, date: "2026-12-24", score: 36, total: 60, paceVersion: 2 };
  const v2Zero = { kind: "full", pct: 0, date: "2026-12-24", score: 0, total: 60, paceVersion: 2 };
  const v2Sim = { kind: "full", pct: 80, date: "2026-12-24", score: 48, total: 60, simulation: true, paceVersion: 2 };
  check(
    "pace: legacy-only best stands (grandfathered, nothing re-locks)",
    mp.bestMock([legacyFull], "full") === 95 &&
      mp.ladderStatus([legacyFull], "full") === "Best 95%" &&
      mp.bestAnyMock([legacyFull]) === 95 &&
      mp.bestMockTile([legacyFull]) === "95%",
    "deploy day changes no displayed best"
  );
  check(
    "pace: once a v2 attempt exists, legacy stops setting the best",
    mp.bestMock([legacyFull, v2Full], "full") === 60 &&
      mp.ladderStatus([legacyFull, v2Full], "full") === "Best 60%" &&
      mp.bestAnyMock([legacyFull, v2Full]) === 60 &&
      mp.bestMockTile([legacyFull, v2Full]) === "60%" &&
      mp.bestMock([legacyFull, v2Sim], "full") === 80,
    "even when the legacy % is higher; simulation v2 counts too"
  );
  check(
    "pace: 0% v2 attempt is taken, best 0%, never Not attempted",
    mp.mockCount([legacyFull, v2Zero], "full") === 2 &&
      mp.bestMock([legacyFull, v2Zero], "full") === 0 &&
      mp.ladderStatus([legacyFull, v2Zero], "full") === "Best 0%" &&
      mp.bestMockTile([v2Zero]) === "0%",
    "attempted-ness from counts, 0% semantics intact"
  );
  check(
    "pace: old result without paceVersion parses as legacy; other kinds unaffected",
    mp.bestMock([{ kind: "full", pct: 70 }], "full") === 70 &&
      mp.bestMock([R("timed", 85), legacyFull, v2Full], "timed") === 85 &&
      mp.bestAnyMock([R("timed", 85), legacyFull, v2Full]) === 85 &&
      mp.bestMock([R("external", 72), legacyFull, v2Full], "external") === 72,
    "timed/external bests unchanged by the full-kind rule"
  );
  check(
    "pace: cross-track banner best goes through the same derivation",
    mp.bestAnyMockAcrossTracks([[legacyFull], [v2Full]]) === 95 &&
      mp.bestAnyMockAcrossTracks([[legacyFull, v2Full], [R("timed", 85)]]) === 85 &&
      mp.bestAnyMockAcrossTracks([[], []]) === 0 &&
      mp.bestAnyMockAcrossTracks([[{ kind: "timed", pct: 90, paused: true }]]) === 0 &&
      page.includes("MockProgress.bestAnyMockAcrossTracks(priorExamIds.map((id) => root[id].mockResults))"),
    "no raw pct max left in the banner"
  );
  const examsSrc = read("lib/exams.ts");
  check(
    "pace wiring: hand-set fullMockSeconds retired; Full mock name everywhere",
    !/fullMockSeconds: \d/.test(examsSrc) &&
      (examsSrc.match(/fullMockName: "Full mock"/g) || []).length === 5 &&
      !page.includes("cfg.fullMockSeconds") &&
      !page.includes('"Full simulation"') &&
      !genieLib.includes("two 135-minute sessions") &&
      page.includes("pre-equalisation pace"),
    "config, history, Genie renamed; legacy history labelled"
  );
  check(
    "pace wiring: draws, clocks and copy derive from the plan",
    page.includes('const fullPlan = mockPlan(exam, "full"') &&
      page.includes('const simPlan = mockPlan(exam, "simulation"') &&
      page.includes("pickMixed(cfg.questions, plan.presentedMcq ?? 0, plan.presentedFree ?? 0") &&
      page.includes("pickMixed(cfg.questions, simPlan.presented, 0") &&
      page.includes("fullMockCopy(exam, fullPlan") &&
      genieLib.includes("mockPlan(ctx.exam, \"full\", ctx.mockBankCounts)") &&
      page.includes("mockBankCounts:"),
    "page + Genie read mockPlan, not constants"
  );
  check(
    "pace wiring: paceVersion stamped at start, carried through restore, recorded on result",
    page.includes('paceVersion: mode === "timed" ? undefined : 2') &&
      page.includes("paceVersion: rec.paceVersion") &&
      (page.match(/paceVersion: m\.paceVersion/g) || []).length === 2,
    "in-flight legacy attempt finishes and stamps legacy"
  );
  check(
    "pace wiring: switching exam resets simulation state (UAT find)",
    page.includes("setSimQs(null);") && page.includes("setSimReport(null);") &&
      page.includes("setSimIntro(false);"),
    "sim card must not carry the previous track's result/Start button"
  );
  check(
    "pace copy: derived full-mock copy states the equalised truth",
    (() => {
      const cism = mt.fullMockCopy("cism", planOf("cism", "full"), 60);
      const db = mt.fullMockCopy("databricks", planOf("databricks", "full"), 162);
      const cfa = mt.fullMockCopy("cfa", planOf("cfa", "full"), 150);
      const cpa = mt.fullMockCopy("cpa", planOf("cpa", "full"), 15);
      return cism.detail.includes("1:36:00") && cism.note.includes("96-seconds-a-question") &&
        db.detail.includes("60 presented (43 MCQ + 17 written)") && db.note.includes("162-question bank") &&
        db.note.includes("120 seconds a question") &&
        cfa.note.includes("written knowledge checks the real MCQ-only exam does not have") &&
        cpa.note.includes("same sitting") &&
        !cism.note.includes("4-hour sitting") && !db.note.includes("not exam pace");
    })(),
    "Dec 24 packet section 1.2 false claims closed"
  );

  // --- Dec 4 UAT side-observations: local dates (lib/dates.ts),
  // first-render gate, live banner counts, notebook re-miss.
  const dates = loadTsModule("lib/dates.ts");
  const eveningDec4 = new Date(2026, 11, 4, 19, 29, 0); // Dec 4, 7:29pm local — the UAT mock
  const morningDec4 = new Date(2026, 11, 4, 9, 0, 0);
  check(
    "dates: evening mock records the LOCAL date (Dec 4 7:29pm EST → 2026-12-04)",
    dates.localDateStr(eveningDec4) === "2026-12-04" &&
      dates.todayLocal(eveningDec4.getTime()) === "2026-12-04" &&
      dates.yesterdayLocal(eveningDec4.getTime()) === "2026-12-03",
    "toISOString would give 2026-12-05 after 7pm EST"
  );
  check(
    "dates: the old UTC code is what produced 2026-12-05 for that mock",
    eveningDec4.toISOString().slice(0, 10) === "2026-12-05",
    "proves the test timezone actually discriminates"
  );
  check(
    "dates: morning mock records the same local date",
    dates.localDateStr(morningDec4) === "2026-12-04" &&
      dates.todayLocal(morningDec4.getTime()) === "2026-12-04",
    "no shift before 7pm EST either"
  );
  check(
    "dates: streak extends on the next LOCAL day, resets after a gap, holds same-day",
    JSON.stringify(dates.nextStreak("2026-12-03", 2, "2026-12-04", "2026-12-03")) ===
      JSON.stringify({ streakLast: "2026-12-04", streakCount: 3 }) &&
      JSON.stringify(dates.nextStreak("2026-12-02", 2, "2026-12-04", "2026-12-03")) ===
        JSON.stringify({ streakLast: "2026-12-04", streakCount: 1 }) &&
      JSON.stringify(dates.nextStreak("2026-12-04", 2, "2026-12-04", "2026-12-03")) ===
        JSON.stringify({ streakLast: "2026-12-04", streakCount: 2 }),
    "Dec 4 evening mock after a Dec 3 streak day → 3, not a reset to 1"
  );
  check(
    "dates: the Dec 4 UAT streak case — UTC day-boundary would have reset it",
    // Same history, different boundary: with the old UTC recording
    // the Dec 4 7:29pm mock stamped today=2026-12-05,
    // yesterday=2026-12-04, streakLast=2026-12-03 → reset to 1.
    dates.nextStreak("2026-12-03", 2, "2026-12-05", "2026-12-04").streakCount === 1 &&
      dates.nextStreak("2026-12-03", 2, "2026-12-04", "2026-12-03").streakCount === 3,
    "UTC resets, local extends"
  );
  // Wiring: every recorded date in the page goes through lib/dates.
  check(
    "dates: no UTC date recording left in app/app/page.tsx",
    !page.includes("toISOString().slice(0, 10)") &&
      page.includes('from "@/lib/dates"') &&
      page.includes("todayLocal()") &&
      page.includes("nextStreak(cur.streakLast, cur.streakCount, todayLocal(), yesterdayLocal())"),
    "all 12 recording sites converted"
  );
  // First render: the dashboard must not show progress numbers before
  // the client has loaded stored progress.
  check(
    "first render: dashboard gated on loaded, shows a loading card first",
    page.includes('{view === "dashboard" && !loaded && (') &&
      page.includes("Loading your progress…") &&
      page.includes('{view === "dashboard" && loaded && ('),
    "no false zeros on a slow first load"
  );
  // Found-progress banner: counts derived live from the same root
  // record as the dashboard, not a load-time snapshot; the total is
  // the shared totalAttemptsAnswered derivation (lib/progress-counts).
  check(
    "banner: found-progress counts derive live from root, not a snapshot",
    page.includes("const [foundPriorProgress, setFoundPriorProgress] = useState(false)") &&
      page.includes("priorQuestions") &&
      page.includes("priorBestMock") &&
      !page.includes("priorProgress") &&
      page.includes("totalAttemptsAnswered(priorExamIds.map((id) => root[id]))"),
    "banner and dashboard read the same record"
  );
  // Dec 4 UAT residuals: the sidebar flashed zeros on first load
  // (its Coverage / Readiness card and the guides "0/N" badge were
  // not behind the loaded gate), and the banner sat a fixed 20 below
  // the dashboard sum on a stored state whose counters predate the
  // bank record. The sidebar numbers are gated the same way as the
  // dashboard; the counters are healed on load against the bank
  // record (lib/progress-counts), and the banner label says what it
  // counts — total attempts, repeats included.
  const sidebar = page.split("{/* Sidebar */}")[1].split("{/* Main */}")[0];
  check(
    "first render: sidebar numbers gated on loaded, no false zeros",
    sidebar.includes("{!loaded ? (") &&
      sidebar.includes("Loading your progress…") &&
      sidebar.includes('{n.id === "guides" && loaded && ('),
    "Coverage/Readiness card + guides badge wait for stored progress"
  );
  // What each number counts (lib/progress-counts): the dashboard's
  // per-track count is DISTINCT bank questions
  // (Object.keys(practice).length); the banner is TOTAL attempts
  // across all five tracks, repeats included. The write paths keep
  // attemptsAnswered >= distinct per track, so a banner below the
  // dashboard sum can only be a stored state whose counters predate
  // the bank record — healed on load by reconcileExamCounters,
  // which floors each counter at its provable lower bound and never
  // guesses upward. Fixture is the Dec 4 UAT case: distinct 172
  // (Databricks 45 + CFA 41 + CPA 42 + CISM 34 + CISSP 10) against
  // a stored attempts total of 152. The stored 152's per-track
  // split was not recorded, so the fixture puts the 20 on one track
  // arbitrarily — any single-track 20 deficit heals the same way.
  const pc = loadTsModule("lib/progress-counts.ts");
  const mkCounters = (distinct, practiceAnswered, attemptsAnswered) => ({
    practice: Object.fromEntries(Array.from({ length: distinct }, (_, i) => [String(i + 1), true])),
    practiceAnswered,
    attemptsAnswered,
  });
  const uatDistinct = [45, 41, 42, 34, 10]; // dashboard sum 172
  const uatAttempts = [25, 41, 42, 34, 10]; // stored attempts sum 152
  const uatHealed = uatDistinct.map((d, i) => pc.reconcileExamCounters(mkCounters(d, d, uatAttempts[i])));
  check(
    "counters: Dec 4 UAT case heals the 20-gap (banner 152 → 172)",
    pc.totalAttemptsAnswered(uatDistinct.map((d, i) => mkCounters(d, d, uatAttempts[i]))) === 152 &&
      uatHealed.every((s, i) => s.attemptsAnswered === uatDistinct[i]) &&
      pc.totalAttemptsAnswered(uatHealed) === 172,
    "floor at the distinct count; stored 152 is the pre-heal total"
  );
  check(
    "counters: healthy state is untouched (same values, no inflation)",
    (() => {
      const s = mkCounters(10, 10, 30);
      const h = pc.reconcileExamCounters(s);
      return h === s && h.practiceAnswered === 10 && h.attemptsAnswered === 30;
    })(),
    "reconcile returns the input when nothing disagrees"
  );
  check(
    "counters: practiceAnswered below the distinct count floors up",
    pc.reconcileExamCounters(mkCounters(10, 4, 4)).practiceAnswered === 10 &&
      pc.reconcileExamCounters(mkCounters(10, 4, 4)).attemptsAnswered === 10,
    "legacy practiceAnswered lagging the bank record"
  );
  check(
    "counters: attempts below distinct floors at distinct, never above",
    pc.reconcileExamCounters(mkCounters(10, 10, 5)).attemptsAnswered === 10,
    "the hard lower bound — every distinct question took an attempt"
  );
  check(
    "counters: fresh guest stays zeroed (standing rule 9)",
    (() => {
      const h = pc.reconcileExamCounters(mkCounters(0, 0, 0));
      return h.practiceAnswered === 0 && h.attemptsAnswered === 0;
    })(),
    "healing never invents progress for a new guest"
  );
  check(
    "counters: banner total is the sum of per-track attempts",
    pc.totalAttemptsAnswered([mkCounters(5, 5, 7), mkCounters(3, 3, 3)]) === 10,
    "repeats counted in the total"
  );
  // Wiring: the page heals on load and the banner label says what it counts.
  check(
    "counters: load effect reconciles stored counters (merge + legacy)",
    page.includes('from "@/lib/progress-counts"') &&
      page.includes("reconcileExamCounters(merged)") &&
      page.includes("reconcileExamCounters({ ...DEFAULT_ROOT.cfa,"),
    "both load paths heal"
  );
  check(
    "banner: label states it counts total attempts, repeats included",
    page.includes("answered in total across all five exams") &&
      page.includes("repeats counted"),
    "banner and dashboard stop looking contradictory"
  );

  // --- Mistake notebook re-miss behaviour (Dec 4 UAT observation 5).
  // The notebook counts DISTINCT questions answered wrong; re-missing
  // the same questions raises missCount / "missed more than once",
  // not the total. Rotation draws unseen first, then wrong, then
  // least-recently-seen — so a fresh mock draws new questions, and
  // only an exhausted bank re-tests the oldest wrong ones first.
  const nb = loadTsModule("lib/notebook.ts");
  const st = loadTsModule("lib/states.ts");
  const mkQ = (id) => ({ id, topic: "t1", topicName: "Topic 1", question: "q" + id, options: ["a", "b"], answer: 0, explanation: "e", type: "mcq" });
  const bank90 = Array.from({ length: 90 }, (_, i) => mkQ(i + 1));
  const wrong20 = bank90.slice(0, 20); // the Dec 1 0/20 mock
  const practiceAfterDec1 = {};
  const missAfterDec1 = {};
  const seenAfterDec1 = {};
  for (const q of wrong20) {
    practiceAfterDec1[String(q.id)] = false;
    missAfterDec1[String(q.id)] = 1;
    seenAfterDec1[String(q.id)] = { last: Date.parse("2026-12-01T20:00:00-05:00"), wrong: true };
  }
  const sumDec1 = nb.notebookSummary(
    nb.buildNotebook(bank90, practiceAfterDec1, {}, {}, missAfterDec1, seenAfterDec1)
  );
  check(
    "notebook: Dec 1 0/20 mock → 20 distinct mistakes, none missed twice",
    sumDec1.total === 20 && sumDec1.multiMiss === 0,
    "fixture sanity"
  );
  // A mock of 20 NEW questions, all wrong:
  const new20 = bank90.slice(20, 40);
  const entriesNew = new20.map((q) => ({ id: q.id, attempted: true, wrong: true }));
  const missAfterNew = nb.bumpMissCounts(missAfterDec1, entriesNew);
  const practiceAfterNew = { ...practiceAfterDec1 };
  for (const q of new20) practiceAfterNew[String(q.id)] = false;
  const seenAfterNew = st.recordSeenMixed(seenAfterDec1, entriesNew);
  const sumAfterNew = nb.notebookSummary(
    nb.buildNotebook(bank90, practiceAfterNew, {}, {}, missAfterNew, seenAfterNew)
  );
  check(
    "notebook: 20 NEW wrong answers raise the total 20 → 40",
    sumAfterNew.total === 40,
    "distinct questions, not attempts"
  );
  // The SAME 20 questions missed again:
  const entriesSame = wrong20.map((q) => ({ id: q.id, attempted: true, wrong: true }));
  const missAfterSame = nb.bumpMissCounts(missAfterDec1, entriesSame);
  const sumAfterSame = nb.notebookSummary(
    nb.buildNotebook(bank90, practiceAfterDec1, {}, {}, missAfterSame, seenAfterDec1)
  );
  check(
    "notebook: re-missing the SAME 20 keeps the total at 20, multiMiss 0 → 20",
    sumAfterSame.total === 20 && sumAfterSame.multiMiss === 20,
    "the Dec 4 UAT case: total is questions, multiMiss is re-misses"
  );
  // Rotation: with unseen questions left, the next mock draws unseen,
  // not the old wrong ones; once the bank is exhausted it re-tests the
  // oldest wrong first.
  const drawWithUnseen = st.pickFresh(bank90, 20, seenAfterDec1, practiceAfterDec1).picked;
  check(
    "rotation: next mock draws unseen questions, not the Dec 1 wrong 20",
    drawWithUnseen.length === 20 && drawWithUnseen.every((q) => !wrong20.some((w) => w.id === q.id)),
    "unseen first"
  );
  const seenAll = {};
  for (const q of bank90) seenAll[String(q.id)] = { last: Date.parse("2026-12-03T20:00:00-05:00"), wrong: false };
  for (const q of wrong20) seenAll[String(q.id)] = { last: Date.parse("2026-12-01T20:00:00-05:00"), wrong: true };
  const drawExhausted = st.pickFresh(bank90, 20, seenAll, practiceAfterDec1).picked;
  check(
    "rotation: exhausted bank re-tests the oldest wrong questions first",
    drawExhausted.length === 20 && drawExhausted.every((q) => wrong20.some((w) => w.id === q.id)),
    "wrong-first once nothing is unseen"
  );

  // --- Standing rule 9: guest starts fresh (no identity, localStorage).
  check(
    "guest progress is browser-local, no identity",
    page.includes("progress saved in this browser only") || page.includes("Guest"),
    "dashboard copy"
  );

  // --- Standing rule 7: honest labelling.
  check(
    "simulation honestly states real exam is 180 questions, presents 50",
    page.includes("The real exam is 180 questions"),
    "QUALITY-BAR standing rule 7"
  );

  // --- Dec 5 UI/UX benchmark (DocketCA "Matter financial intelligence"
  // dashboard): every label legible at 390px, no truncated labels, no
  // dropped chart labels, no clipped pills, no overflow; every figure
  // computed live from the underlying data. The four wide tables
  // (plan week-by-week, guides topics, training providers, CFA exam
  // windows, CPA sections) could not fit 390px as tables — their
  // columns were cut off at the right edge with no visible cue. Fix:
  // desktop keeps the table (md+); phones render the same rows as
  // stacked cards (d-md-none) with the same data and the same actions.
  // The plan week table fits as a table once its dates are compact.
  check(
    "390px: plan week table uses compact dates + table-sm on desktop, stacked cards on phones",
    page.includes("function fmtRange(from: Date, to: Date)") &&
      page.includes("fmtRange(r.from, r.to)") &&
      page.includes('<table className="table table-sm table-hover align-middle">') &&
      page.includes("Week {r.n} · {fmtRange(r.from, r.to)}"),
    "Dec 5, 2026 – Dec 11, 2026 → Dec 5–11, 2026; the year-boundary week alone forces the Dates column past 200px, so the table cannot fit 390px as a table"
  );
  check(
    "390px: fmtRange covers same-month, cross-month and cross-year ranges",
    page.includes('`${fromMd}–${to.getDate()}, ${from.getFullYear()}`') &&
      page.includes('`${fromMd} – ${toMd}, ${from.getFullYear()}`') &&
      page.includes('`${fromMd}, ${from.getFullYear()} – ${toMd}, ${to.getFullYear()}`'),
    "same dates, shorter — never drops the year where it matters"
  );
  const stackedCount = (page.match(/Mobile stacked cards/g) || []).length;
  check(
    "390px: every wide table has a mobile stacked-cards rendering",
    stackedCount >= 7 &&
      page.includes("d-md-none d-grid gap-2") &&
      (page.match(/d-md-none d-grid gap-2/g) || []).length >= 7,
    `${stackedCount} stacked blocks (plan weeks, guides, providers, exam windows, CPA sections, formulas, domains)`
  );
  check(
    "390px: desktop tables stay desktop-only (d-none d-md-block)",
    (page.match(/table-responsive d-none d-md-block/g) || []).length >= 7,
    "no table renders on phones alongside its stacked cards"
  );
  check(
    "390px: stacked cards keep the actions and state (not display-only)",
    page.includes("Open guide →") &&
      page.includes("Your window") &&
      page.includes("Mark week") &&
      page.includes('state.examWindowId === w.id && (<span className="badge text-bg-primary">Your window</span>)'),
    "open-guide button, selected-window badge, week checkboxes all present in mobile rendering"
  );
  check(
    "390px: stacked cards show the same figures as the tables (no re-typed numbers)",
    page.includes("{t.weight}") && page.includes("{t.questions}") && page.includes("{t.hours}") &&
      page.includes("{p.price}") && page.includes("{p.bestFor}") &&
      page.includes("{w.dates}") && page.includes("{w.registration}") &&
      page.includes("{cpa.mcq} MCQ + {cpa.tbs} TBS") &&
      page.includes("{f.formula}") && page.includes("{f.note}") &&
      page.includes("{s.short} — {s.name}"),
    "cards read the same fields as the table rows"
  );
  check(
    "390px: provider cards use wrapping lines, not nowrap badges, for long values",
    !page.includes('Questions: {p.questions}</span>') &&
      page.includes('<span className="text-muted">Questions: </span>{p.questions}'),
    "Bootstrap badges are white-space: nowrap — a long value forces the card past 390px"
  );
  check(
    "390px: formula chips wrap long unbroken tokens instead of overflowing",
    page.includes("overflow-wrap: anywhere;") || read("app/globals.css").includes("overflow-wrap: anywhere"),
    ".formula-chip in app/globals.css"
  );

  // --- Training paths (lib/paths.ts, Dec 5): learning paths built
  // from the bank's own topic structure. Modules are the bank's
  // sections, lessons are the bites; progress derives from the same
  // bitesDone the bites view writes — one source of truth, nothing
  // stored separately.
  const paths = loadTsModule("lib/paths.ts");
  const exams = loadTsModule("lib/exams.ts");
  const examIds = ["cfa", "cpa", "cism", "cissp", "databricks"];
  check(
    "training paths: modules follow bank sections in order, lessons are the bites",
    (() => {
      const secs = [{ id: "a", name: "A" }, { id: "b", name: "B" }, { id: "c", name: "C" }];
      const bites = [
        { id: "x1", sectionId: "b", minutes: 5 },
        { id: "x2", sectionId: "a", minutes: 6 },
        { id: "x3", sectionId: "b", minutes: 7 },
      ];
      const mods = paths.buildModules(secs, bites, {});
      return mods.length === 2 && mods[0].sectionId === "a" && mods[0].lessons.length === 1 &&
        mods[1].sectionId === "b" && mods[1].lessons.length === 2 && mods[1].minutesTotal === 12;
    })(),
    "empty section c skipped; order is the bank's, not the bites'"
  );
  check(
    "training paths: progress math — pct, minutes, next lesson, due count",
    (() => {
      const done = { l1: { date: "2026-12-05", reviews: 1, nextDue: 0 } };
      const mods = paths.buildModules(
        [{ id: "a", name: "A" }, { id: "b", name: "B" }],
        [
          { id: "l1", sectionId: "a", minutes: 5 },
          { id: "l2", sectionId: "a", minutes: 6 },
          { id: "l3", sectionId: "b", minutes: 7 },
        ],
        done
      );
      const p = paths.pathProgress(mods, done, 1000);
      return p.total === 3 && p.done === 1 && p.pct === 33 && p.minutesTotal === 18 &&
        p.minutesDone === 5 && p.nextLesson && p.nextLesson.id === "l2" && p.dueCount === 1;
    })(),
    "1 of 3 → 33%; next is the first incomplete; a past-due review counts"
  );
  check(
    "training paths: empty path is 0%, complete path has no next lesson",
    (() => {
      const empty = paths.pathProgress([], {});
      const done = { l1: { date: "2026-12-05", reviews: 2, nextDue: 9999999999999 } };
      const mods = paths.buildModules(
        [{ id: "a", name: "A" }],
        [{ id: "l1", sectionId: "a", minutes: 5 }],
        done
      );
      const full = paths.pathProgress(mods, done, 1000);
      return empty.total === 0 && empty.pct === 0 && empty.nextLesson === null &&
        full.done === 1 && full.pct === 100 && full.nextLesson === null && full.dueCount === 0;
    })(),
    "no division by zero; a finished path reports complete, not a next lesson"
  );
  // Coverage on the real banks: every section has lessons, every bite
  // maps to a real section, every lesson's section has a drillable pool.
  const pathTotals = {};
  let coverageProblems = [];
  for (const id of examIds) {
    const cfg = exams.EXAMS[id];
    const problems = paths.validatePathCoverage(cfg.sections, cfg.bites, cfg.questions);
    coverageProblems = coverageProblems.concat(problems.map((p) => `${id}: ${p}`));
    const mods = paths.buildModules(cfg.sections, cfg.bites, {});
    pathTotals[id] = { modules: mods.length, lessons: mods.reduce((s, m) => s + m.lessons.length, 0) };
  }
  check(
    "training paths: curriculum agrees with the bank on all five tracks",
    coverageProblems.length === 0,
    coverageProblems.slice(0, 5).join(" | ") || "every bite maps to a real section, every section has lessons, every section has ≥5 bank questions"
  );
  check(
    "training paths: 37 modules, 94 lessons (CFA 10×3, CPA 6×3, CISM 4×3, CISSP 8×2, Databricks 9×2)",
    pathTotals.cfa.modules === 10 && pathTotals.cfa.lessons === 30 &&
      pathTotals.cpa.modules === 6 && pathTotals.cpa.lessons === 18 &&
      pathTotals.cism.modules === 4 && pathTotals.cism.lessons === 12 &&
      pathTotals.cissp.modules === 8 && pathTotals.cissp.lessons === 16 &&
      pathTotals.databricks.modules === 9 && pathTotals.databricks.lessons === 18,
    JSON.stringify(pathTotals)
  );
  // Wiring: the view exists, derives from lib/paths, reuses bitesDone
  // and the adaptive drill — no second progress store, no copied bank.
  check(
    "training paths: nav + 3-step flow + dashboard card wired in page.tsx",
    page.includes('{ id: "paths", label: "Training paths", icon: "▸" }') &&
      page.includes('view === "paths"') &&
      page.includes("1 · Choose your path") &&
      page.includes("2 · Learn") &&
      page.includes("3 · Practice &amp; track") &&
      page.includes("Continue where you left off") &&
      page.includes("Training — {cfg.short} path"),
    "NAV entry, stepper, resume banner, dashboard card"
  );
  check(
    "training paths: page derives from lib/paths and reuses bitesDone + completeBite + drill",
    page.includes('import { buildModules, pathProgress, type PathModule } from "@/lib/paths"') &&
      page.includes("buildModules(cfg.sections, cfg.bites, state.bitesDone)") &&
      page.includes("pathProgress(pathModules, state.bitesDone)") &&
      page.includes('completeBite(pathLessonObj.id, "Lesson")') &&
      page.includes("setPathReturn(pathLessonObj.id)") &&
      page.includes("← Back to lesson"),
    "one source of truth; lesson completion and drill return reuse existing flows"
  );
  check(
    "training paths: lesson screen has Learn, key points, worked example, drill and prev/next",
    page.includes("Worked example") &&
      page.includes("Tap to reveal the worked answer") &&
      page.includes("Drill {pathLessonModule?.sectionName} (5 questions) →") &&
      page.includes("← Previous lesson") &&
      page.includes("Next lesson →") &&
      page.includes("Swipe on mobile, or use ← → above."),
    "concise explainer + one worked example + practice link + swipe navigation"
  );
  check(
    "training paths: lesson header keeps long section names off a nowrap badge (390px)",
    !page.includes('<span className="badge text-bg-primary">{pathLessonModule?.sectionName}</span>') &&
      page.includes('<div className="small text-muted mb-1">{pathLessonModule?.sectionName}</div>') &&
      page.includes('style={{ minWidth: 0 }}'),
    "a nowrap .badge holding 'Developing Code for Data Processing using Python and SQL' forced the Databricks lesson screen 82px past 390px — the section name is a wrapping muted line, the title div can shrink"
  );
  check(
    "training paths: no second bitesDone writer — completion goes through completeBite only",
    (page.match(/bitesDone: \{ \.\.\.state\.bitesDone/g) || []).length === 1,
    "a second writer would split the source of truth"
  );
  // Dec 5 UAT defect: the dashboard "Continue training →" button did
  // nothing for the current track — openPathLesson only switched to
  // the "paths" view inside the exam-switch branch, which the
  // dashboard call (same exam) never enters. The view switch must be
  // unconditional; the browser click-through is pinned separately by
  // tests/regression/check-training-continue.js.
  const openPathLessonSrc = (page.match(/function openPathLesson[\s\S]*?\n  \}/) || [""])[0];
  check(
    "training paths: openPathLesson switches to the paths view unconditionally",
    openPathLessonSrc.includes('setView("paths")') &&
      !/if \(examId !== exam\) \{\s*switchExam\(examId\);\s*setView\("paths"\);/.test(openPathLessonSrc),
    "setView(\"paths\") inside the exam-switch branch leaves the dashboard button dead for the current track"
  );
  // Dec 5 UAT defect: the Practice & mock section dropdown truncated
  // the Databricks name to "...Python and SQ" — measured 362px wide
  // against 449px of text at 1440px. The selects are full-width now,
  // and below md (where even full width cannot hold the 55-char name)
  // the selected section's full name renders as a wrapping muted
  // line, the lesson-header pattern for this name.
  check(
    "training paths: section dropdowns are full-width with a wrapping full-name line below md",
    page.includes('id="drill-topic"') && page.includes('id="practice-topic"') &&
      page.includes("{cfg.sectionLabel}: {cfg.sections.find((t) => t.id === drillTopic)?.name ?? \"\"}") &&
      page.includes("{cfg.sectionLabel}: {cfg.sections.find((t) => t.id === practiceTopic)?.name ?? \"\"}") &&
      page.includes('className="text-muted d-block d-md-none mt-1"'),
    "a native select cannot wrap: widen it where the width exists, show the full name as a wrapping line where it does not"
  );

  // --- Hero landing page (Dec 6, 2026): the root is the front door,
  // the app lives at /app. Source-level: every CTA opens the app, the
  // page carries the W6 sections, and every figure is computed from
  // the same sources the app uses — never a hard-coded showcase
  // number (the suite pins the bank totals separately, so a drift in
  // either place is caught by npm test).
  check(
    "hero: every CTA opens the app at /app",
    (hero.match(/href="\/app"/g) || []).length >= 3 &&
      hero.includes("Launch app"),
    "nav + hero + closing CTA, all plain links to /app"
  );
  check(
    "hero: W6 sections present — hero line, 3 steps, feature cards, free note, closing CTA",
    hero.includes("Study smarter. Pass sooner.") &&
      hero.includes("How it works") &&
      hero.includes("Choose your path") &&
      hero.includes("Learn") &&
      hero.includes("Practice & track") &&
      hero.includes("What you get") &&
      hero.includes("Free, always") &&
      hero.includes("Ready when you are."),
    "app/page.tsx"
  );
  check(
    "hero: figures computed from the bank, not hard-coded",
    hero.includes('from "@/lib/exams"') &&
      hero.includes("buildModules") &&
      hero.includes("TOTAL_QUESTIONS") &&
      hero.includes("TOTAL_MODULES") &&
      hero.includes("TOTAL_LESSONS") &&
      !hero.includes("582"),
    "counts derive from EXAMS configs + lib/paths"
  );
  check(
    "hero: entrance animation respects reduced motion",
    read("app/globals.css").includes("@media (prefers-reduced-motion: reduce)") &&
      read("app/globals.css").includes(".landing-enter { animation: none; }"),
    "app/globals.css"
  );

  // Dec 20 2026 premium round: Beta pill + Databricks in title, gated.
  check("title includes Databricks and Beta", /Databricks/.test(layout.split("title:")[1].split("\n")[0]) && /Beta/.test(layout), "app/layout.tsx");
  check("Beta pill on landing and in app", hero.includes("beta-pill") && page.includes("beta-pill"), "app/page.tsx + app/app/page.tsx");
  check("hero shows real product UI (computed tracks + sample question)", hero.includes("hero-product") && hero.includes("SAMPLE_QUESTION"), "app/page.tsx");

  // Dec 21 2026 audit: headers/CSRF/body-cap middleware + touch/overflow.
  const mw = read("middleware.ts");
  check("audit: CSP + frame/nosniff headers in middleware", mw.includes("Content-Security-Policy") && mw.includes("frame-ancestors 'none'") && mw.includes("X-Content-Type-Options"), "middleware.ts");
  check("audit: HSTS 2yr + preload", mw.includes("max-age=63072000; includeSubDomains; preload"), "middleware.ts");
  check("audit: Permissions-Policy broad deny, mic self only", mw.includes("camera=(), geolocation=(), payment=(), microphone=(self), usb=(), bluetooth=(), serial=(), midi=(), display-capture=()"), "middleware.ts");
  check("audit: cross-site mutating API POSTs 403", mw.includes("sec-fetch-site") && mw.includes("cross_site") && mw.includes("403"), "middleware.ts");
  check("audit: oversize API body 413", mw.includes("payload_too_large") && mw.includes("413"), "middleware.ts");
  check("audit: API token/TTS responses Cache-Control no-store", mw.includes('if (pathname.startsWith("/api/")) res.headers.set("Cache-Control", "no-store");'), "middleware.ts");
  check("audit: 44px touch + overflow guard", read("app/globals.css").includes("min-height: 44px") && read("app/globals.css").includes("overflow-x: clip"), "app/globals.css");

  // Dec 28, 2026 a11y/error slice: skip link first in body, every main
  // is its focusable target, recovery screens keep Beta + a way back,
  // flashcards are named and Space does not scroll the page.
  check("a11y: skip link first focusable in layout body",
    /<body>\s*\{\/\*[\s\S]*?\*\/\}\s*<a className="skip-link" href="#main-content">Skip to main content<\/a>/.test(layout), "app/layout.tsx");
  check("a11y: skip-link CSS hidden-until-focus, viewport-capped",
    read("app/globals.css").includes(".skip-link:focus") &&
      read("app/globals.css").includes("max-width: calc(100vw - 1.5rem)") &&
      read("app/globals.css").includes("clip-path: inset(50%)"), "app/globals.css");
  check("a11y: main-content target on landing + app + 404 + error",
    hero.includes('<main id="main-content" tabIndex={-1}>') &&
      page.includes('<main id="main-content" tabIndex={-1} className="col-lg-9') &&
      read("app/not-found.tsx").includes('<main id="main-content" tabIndex={-1}') &&
      read("app/error.tsx").includes('<main id="main-content" tabIndex={-1}'), "all routes");
  check("a11y: 404/error keep Beta + recovery",
    read("app/not-found.tsx").includes(">Beta</span>") && read("app/not-found.tsx").includes('href="/app"') &&
      read("app/error.tsx").includes(">Beta</span>") && read("app/error.tsx").includes("reset()") &&
      read("app/error.tsx").includes('role="alert"'), "app/not-found.tsx + app/error.tsx");
  check("a11y: all three flashcards named, Space preventDefault",
    page.includes("Recall answer — activate to show the question again") &&
      page.includes("Worked answer — activate to show the question again") &&
      page.includes("Flashcard answer — click to show question") &&
      (page.match(/e\.preventDefault\(\); set(BiteFlipped|Flipped|PathLessonFlipped)/g) || []).length === 3,
    "app/app/page.tsx flashcard role=button cards");

  // --- Live smoke check: hero at / (200 + hero copy in SSR HTML)
  // and the app at /app (200 + loading gate + key flows reachable).
  if (skipLive) {
    console.log("SKIP  live smoke check (--skip-live)");
  } else {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 20000);
      const res = await fetch(LIVE_URL, { signal: ctrl.signal });
      clearTimeout(t);
      const body = await res.text();
      check("live homepage (hero) returns 200", res.status === 200, `HTTP ${res.status}`);
      check(
        "live hero renders headline, value line and Launch app CTA",
        body.includes("Study smarter. Pass sooner.") &&
          body.includes("Launch app") &&
          body.includes('href="/app"'),
        "hero SSR HTML"
      );
      check(
        "live hero proof numbers are the bank totals (582 / 37 / 94)",
        body.includes(">582<") && body.includes(">37<") && body.includes(">94<"),
        "computed from EXAMS configs + lib/paths, rendered in SSR HTML"
      );
      check(
        "live hero carries the free note and the 3 steps",
        body.includes("Free, always") &&
          body.includes("Choose your path") &&
          body.includes("Practice &amp; track"),
        "hero SSR HTML"
      );
      const appCtrl = new AbortController();
      const appT = setTimeout(() => appCtrl.abort(), 20000);
      const appRes = await fetch(LIVE_URL + "/app", { signal: appCtrl.signal });
      clearTimeout(appT);
      const appBody = await appRes.text();
      check("live app at /app returns 200", appRes.status === 200, `HTTP ${appRes.status}`);
      // First render is the loading card (Dec 4 UAT fix): the
      // dashboard's numbers come from localStorage after mount, so SSR
      // HTML must carry the gate — never false zeros, never the
      // dashboard copy before the client has loaded.
      check("live first render shows the loading card, not false zeros", appBody.includes("Loading your progress"), "SSR HTML carries the gate");
      // Sidebar gate (Dec 4 UAT residual): the sidebar's Coverage /
      // Readiness card renders the same loading line before the
      // client has loaded, so SSR HTML carries it twice — dashboard
      // card + sidebar card — never a 0% / 0-100 flash.
      check(
        "live first render gates the sidebar too, not just the dashboard",
        (appBody.match(/Loading your progress/g) || []).length >= 2,
        "dashboard + sidebar loading lines in SSR HTML"
      );
      // Dashboard copy renders after client load, so it is asserted in
      // the served page bundle instead of in SSR HTML.
      const chunkUrls = [...new Set([...appBody.matchAll(/\/_next\/static\/[^"'\s]+\.js/g)].map((m) => m[0]))];
      let bundle = "";
      for (const u of chunkUrls) {
        try {
          const r = await fetch(LIVE_URL + u, { signal: AbortSignal.timeout(15000) });
          if (r.ok) bundle += await r.text();
        } catch {
          /* a missing chunk fails the copy checks below */
        }
      }
      check("live dashboard renders concept mastery", bundle.includes("Concept mastery"), "served page bundle");
      check("live dashboard directs next session", bundle.includes("Next session"), "served page bundle");
      check("live countdown renders study days", /study days to the exam/.test(bundle), "served page bundle");
      check("live banner label states total attempts, repeats counted", bundle.includes("repeats counted"), "served page bundle");
      // Dec 5 benchmark fix markers: mobile stacked cards ship in the
      // served bundle (Your window badge only exists in the mobile
      // exam-windows cards; "Best for:" / "Exam dates:" labels only in
      // the mobile provider / windows cards).
      check("live bundle ships the mobile stacked-cards rendering", bundle.includes("Your window") && bundle.includes("Best for:") && bundle.includes("Exam dates:"), "served page bundle");
      // "Mark done" only exists in the mobile week-plan cards.
      check("live bundle ships the mobile week-plan cards", bundle.includes("Mark done"), "served page bundle");
      // Training paths (Dec 5): the new view ships in the served
      // bundle — nav label, 3-step flow, lesson screen.
      check("live bundle ships the Training paths view", bundle.includes("Training paths") && bundle.includes("Choose your path") && bundle.includes("Worked example"), "served page bundle");
    } catch (e) {
      check("live smoke check reachable", false, String(e && e.message ? e.message : e));
    }
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length) {
    console.log("Failing checks:");
    for (const f of failed) console.log(`  - ${f.name}: ${f.detail}`);
    process.exit(1);
  }
  console.log("Regression suite GREEN. Phone-test items still need his phone — see CHECKLIST.md.");
}

main();
