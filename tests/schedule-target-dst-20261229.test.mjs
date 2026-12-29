// Exam Prep Dec 29 2026 (round 9): non-CFA schedule target DST residual.
// Run: TZ=America/Toronto node tests/schedule-target-dst-20261229.test.mjs
// (npm run test:target-dst sets the timezone.)
//
// The non-CFA target was `Date.now() + plan.totalDays * DAY_MS` — fixed
// 24h steps from the current wall-clock time. Across a DST transition
// that lands an hour off the intended calendar date, and near midnight
// the displayed plan-end date (and daysToExam / study-day count) shifts
// a whole day:
//   fall-back, 00:30 Oct 24 2026 + 16 fixed days = 23:30 Nov 8 (a day
//     early; intended Nov 9), so the plan loses a day;
//   spring-forward, 23:30 Mar 6 2027 + 16 fixed days = 00:30 Mar 23
//     (a day late; intended Mar 22), so the plan gains a day.
// The target must be local midnight exactly totalDays calendar days
// after today — the same shape as the CFA exam-window target, and the
// day after the last plan row (rows start at today's local midnight).
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

// lib/schedule.ts imports extensionless siblings, which Node ESM cannot
// resolve; transpile + CJS-evaluate it exactly like the Dec 29 DST test.
function loadTsModule(rel) {
  const ts = require("typescript");
  const Module = require("node:module");
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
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

const { buildStudySchedule, planTargetMs } = loadTsModule("lib/schedule.ts");
assert.equal(typeof planTargetMs, "function", "lib/schedule exports planTargetMs");

const local = (y, m, d, h = 0, mi = 0, s = 0, ms = 0) =>
  new Date(y, m - 1, d, h, mi, s, ms).getTime();
const DAY_MS = 86400000;

// Independent calendar-day difference (UTC-normalised local dates).
function calendarDiff(aMs, bMs) {
  const a = new Date(aMs);
  const b = new Date(bMs);
  return Math.round(
    (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
      Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY_MS
  );
}

function assertTarget(label, nowMs, totalDays, expectedMs) {
  const got = planTargetMs(nowMs, totalDays);
  assert.equal(got, expectedMs, `${label}: target ${new Date(got)} != ${new Date(expectedMs)}`);
  const d = new Date(got);
  assert.deepEqual(
    [d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds()],
    [0, 0, 0, 0],
    `${label}: target is not local midnight`
  );
  assert.equal(calendarDiff(nowMs, got), totalDays, `${label}: calendar days`);
}

// --- The two near-midnight defects, shown against the old formula. ---
{
  const now = local(2026, 10, 24, 0, 30); // fall-back Nov 1 inside span
  assert.equal(new Date(now + 16 * DAY_MS).getDate(), 8, "old formula: Nov 8, a day early");
  assertTarget("fall-back early-morning", now, 16, local(2026, 11, 9));
}
{
  const now = local(2027, 3, 6, 23, 30); // spring-forward Mar 14 inside span
  assert.equal(new Date(now + 16 * DAY_MS).getDate(), 23, "old formula: Mar 23, a day late");
  assertTarget("spring-forward late-night", now, 16, local(2027, 3, 22));
}

// --- Adversarial edges. ---
// Last millisecond of the day / first millisecond, both transitions.
assertTarget("fall-back 23:59:59.999", local(2026, 10, 24, 23, 59, 59, 999), 16, local(2026, 11, 9));
assertTarget("fall-back 00:00:00.001", local(2026, 10, 24, 0, 0, 0, 1), 16, local(2026, 11, 9));
assertTarget("spring 23:59:59.999", local(2027, 3, 6, 23, 59, 59, 999), 16, local(2027, 3, 22));
assertTarget("spring 00:00:00.001", local(2027, 3, 6, 0, 0, 0, 1), 16, local(2027, 3, 22));
// Exactly midnight on the transition days themselves.
assertTarget("fall-back day midnight", local(2026, 11, 1), 7, local(2026, 11, 8));
assertTarget("spring day midnight", local(2027, 3, 14), 7, local(2027, 3, 21));
// The repeated fall-back hour: 01:30 happens twice on Nov 1 2026.
{
  const first0130 = local(2026, 11, 1, 1, 30);
  assertTarget("repeated hour first", first0130, 7, local(2026, 11, 8));
  assertTarget("repeated hour second", first0130 + 3600000, 7, local(2026, 11, 8));
}
// The skipped spring hour: 02:30 Mar 14 2027 does not exist (JS
// normalises it); the target date must still be exact.
assertTarget("skipped hour", local(2027, 3, 14, 2, 30), 7, local(2027, 3, 21));
// Real plan lengths: 12 weeks (CISM/CISSP/Databricks) across both
// transitions in one span, and a non-DST span (behaviour unchanged).
assertTarget("84d fall+spring", local(2026, 10, 24, 0, 30), 84, local(2027, 1, 16));
assertTarget("84d Dec 29", local(2026, 12, 29, 15, 39), 84, local(2027, 3, 23));
assertTarget("0 days", local(2026, 10, 24, 23, 30), 0, local(2026, 10, 24));
assertTarget("1 day over fall-back", local(2026, 10, 31, 0, 30), 1, local(2026, 11, 1));
assertTarget("1 day over spring", local(2027, 3, 13, 23, 30), 1, local(2027, 3, 14));
// Leap day inside the span.
assertTarget("leap span", local(2028, 2, 28, 0, 30), 2, local(2028, 3, 1));

// --- Sweep: every day around both transitions x near-midnight times x
// plan lengths — calendar difference and midnight must always hold. ---
for (const [y, m, d] of [[2026, 10, 20], [2027, 3, 1], [2026, 12, 20]]) {
  for (let offset = 0; offset < 30; offset++) {
    for (const [h, mi] of [[0, 0], [0, 30], [1, 30], [12, 0], [23, 30], [23, 59]]) {
      const base = new Date(y, m - 1, d + offset, h, mi);
      for (const totalDays of [1, 7, 16, 84, 365]) {
        const got = planTargetMs(base.getTime(), totalDays);
        assert.equal(calendarDiff(base.getTime(), got), totalDays,
          `sweep ${base} +${totalDays}d -> ${new Date(got)}`);
        const g = new Date(got);
        assert.deepEqual([g.getHours(), g.getMinutes(), g.getSeconds()], [0, 0, 0],
          `sweep midnight ${base} +${totalDays}d`);
      }
    }
  }
}

// --- Integration: the schedule built on the target keeps its full
// length near midnight across fall-back (old target lost a day). ---
{
  const topic = {
    id: "ethics", name: "Ethical & Professional Standards", short: "Ethics",
    masteryPct: 50, accuracy: 0.5, total: 10, measured: true,
    mistakes: 0, unanswered: 10, trend: null,
  };
  const now = local(2026, 10, 24, 0, 30);
  const sched = buildStudySchedule({
    topics: [topic], dueReviews: [], now, examStartMs: planTargetMs(now, 16),
  });
  assert.equal(sched.daysToExam, 16, "integration daysToExam");
  assert.equal(sched.studyDays, 12, "integration studyDays");
  assert.equal(sched.restDays, 3, "integration restDays");
  assert.equal(sched.days[sched.days.length - 1].dateMs, local(2026, 11, 7),
    "integration last study day Sat Nov 7");
}

// --- Source guard: the page must use the helper, not fixed-ms math. ---
{
  const page = fs.readFileSync(path.join(ROOT, "app/app/page.tsx"), "utf8");
  assert.ok(page.includes("planTargetMs(Date.now(), plan.totalDays)"),
    "page.tsx computes the non-CFA target via planTargetMs");
  assert.ok(!page.includes("Date.now() + plan.totalDays"),
    "page.tsx no longer adds fixed DAY_MS to Date.now() for the target");
}

console.log("schedule-target-dst OK");
