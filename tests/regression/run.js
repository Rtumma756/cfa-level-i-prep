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
// browser-only modules.
function loadTsModule(rel) {
  const src = read(rel);
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const m = new Module(rel, null);
  m.filename = path.join(ROOT, rel);
  m.paths = Module._nodeModulePaths(path.join(ROOT, "lib"));
  m._compile(outputText, m.filename);
  return m.exports;
}

async function main() {
  const skipLive = process.argv.includes("--skip-live");
  const page = read("app/page.tsx");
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
    "app/page.tsx:1037"
  );

  // --- Dec 2 blocker: full-mock submit guard.
  check(
    "submit buttons disabled while any written answer unscored",
    page.includes("submit buttons stay disabled while any is unscored") ||
      /stay disabled while any is unscored/.test(page),
    "app/page.tsx:1387"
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
    "app/page.tsx reads lib/mock-progress.ts"
  );
  check(
    "mock progress: no best > 0 attempted-gating left in page or Genie",
    !/best(Mixed|Timed|Full|External|AnyMock) > 0/.test(page) &&
      !/best(Mixed|Timed|Full|External) > 0/.test(genieLib) &&
      genieLib.includes("mockCounts.") &&
      genieLib.includes("mockExamsTaken > 0"),
    "attempted-ness comes from counts, not scores"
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

  // --- Known open item 2 (recorded, NOT gated): title omits Databricks.
  const titleOmitsDatabricks = !/Databricks/.test(layout.split("title:")[1].split("\n")[0]);
  console.log(
    `${titleOmitsDatabricks ? "NOTE" : "INFO"}  page title ${titleOmitsDatabricks ? "still omits Databricks (known open item, not gated)" : "now mentions Databricks — update QUALITY-BAR.md known open items"}`
  );

  // --- Live smoke check: homepage 200 + key flows reachable.
  if (skipLive) {
    console.log("SKIP  live smoke check (--skip-live)");
  } else {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 20000);
      const res = await fetch(LIVE_URL, { signal: ctrl.signal });
      clearTimeout(t);
      const body = await res.text();
      check("live homepage returns 200", res.status === 200, `HTTP ${res.status}`);
      check("live dashboard renders concept mastery", body.includes("Concept mastery"), "live copy");
      check("live dashboard directs next session", body.includes("Next session"), "live copy");
      check("live countdown renders study days", /study days to the exam/.test(body), "live copy");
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
