// Exam Prep Dec 30 2026 (round 11): plan-row week dates + daysUntil DST.
// Run: TZ=America/Toronto node tests/plan-row-dst-20261230.test.mjs
// (npm run test:planrow-dst sets the timezone.)
//
// Residual flagged by the round-9 tester: the study-plan rows (CPA,
// CISM/CISSP/Databricks, CFA branches) stepped week dates by fixed
// 86400000ms from local midnight, and daysUntil used
// ceil(ms/86400000). Across fall-back (25-hour day, Sun Nov 1 2026 in
// Toronto) a week row starting Mon Oct 26 showed week 2 as
// Nov 1 23:00 – Nov 7 23:00 (displayed Nov 1–7, overlapping week 1;
// intended Nov 2–8), and daysUntil said 17 for the 16-calendar-day
// span Oct 24 -> Nov 9 (2 for Nov 1 -> Nov 2). Across spring-forward
// (23-hour day, Sun Mar 14 2027) rows landed at 01:00 instead of
// midnight, and a past target 16 calendar days back read -15.
// Fix: reuse lib/schedule's existing calendar-day helpers
// (addCalendarDays / calendarDaysBetween, now exported) at every
// plan-row and daysUntil call site, incl. the CFA totalDays count
// that sizes the rows. No other behaviour changes.
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

// Same transpile + CJS-evaluate loader as the Dec 29 DST tests.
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

const { addCalendarDays, calendarDaysBetween } = loadTsModule("lib/schedule.ts");
assert.equal(typeof addCalendarDays, "function", "lib/schedule exports addCalendarDays");
assert.equal(typeof calendarDaysBetween, "function", "lib/schedule exports calendarDaysBetween");

const local = (y, m, d, h = 0, mi = 0, s = 0, ms = 0) =>
  new Date(y, m - 1, d, h, mi, s, ms).getTime();
const DAY_MS = 86400000;
const oldDaysUntil = (aMs, bMs) => Math.ceil((bMs - aMs) / DAY_MS);

function assertMidnight(label, ms, expectedMs) {
  assert.equal(ms, expectedMs, `${label}: ${new Date(ms)} != ${new Date(expectedMs)}`);
  const d = new Date(ms);
  assert.deepEqual(
    [d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds()],
    [0, 0, 0, 0],
    `${label}: not local midnight`
  );
}

// --- The defects, shown against the old formulas. ---
{
  // Fall-back plan rows: start Mon Oct 26 2026 midnight.
  const start = local(2026, 10, 26);
  assert.equal(new Date(start + 7 * DAY_MS).getTime(), local(2026, 11, 1, 23),
    "old row from: Nov 1 23:00, a day early");
  assert.equal(new Date(start + 13 * DAY_MS).getTime(), local(2026, 11, 7, 23),
    "old row to: Nov 7 23:00, a day early");
  // Spring-forward plan rows: start Mon Mar 8 2027 midnight.
  const sStart = local(2027, 3, 8);
  assert.equal(new Date(sStart + 7 * DAY_MS).getTime(), local(2027, 3, 15, 1),
    "old row from: Mar 15 01:00, not midnight");
  // daysUntil ceil defects.
  assert.equal(oldDaysUntil(local(2026, 10, 24), local(2026, 11, 9)), 17,
    "old daysUntil fall span: 17 for 16 calendar days");
  assert.equal(oldDaysUntil(local(2026, 11, 1), local(2026, 11, 2)), 2,
    "old daysUntil fall-back day: 2 for tomorrow");
  assert.equal(oldDaysUntil(local(2027, 3, 22), local(2027, 3, 6)), -15,
    "old daysUntil past spring span: -15 for 16 days ago");
}

// --- Plan-row stepping (CPA / 12-week / CFA row shapes). ---
function assertRows(label, startMs, weeks) {
  let prevTo = null;
  for (let w = 0; w < weeks; w++) {
    const from = addCalendarDays(startMs, w * 7);
    const to = addCalendarDays(startMs, w * 7 + 6);
    assertMidnight(`${label} wk${w + 1} from`, from, addCalendarDays(startMs, w * 7));
    assertMidnight(`${label} wk${w + 1} to`, to, addCalendarDays(startMs, w * 7 + 6));
    assert.equal(calendarDaysBetween(from, to), 6, `${label} wk${w + 1} spans 7 dates`);
    if (prevTo !== null) {
      assert.equal(calendarDaysBetween(prevTo, from), 1,
        `${label} wk${w + 1} starts the day after wk${w} ends (no overlap/gap)`);
    }
    prevTo = to;
  }
}
assertRows("fall-back", local(2026, 10, 26), 12);
assertRows("spring-forward", local(2027, 3, 8), 12);
assertRows("leap Feb", local(2028, 2, 21), 4);
assertRows("year boundary", local(2026, 12, 28), 4);
assertMidnight("fall wk2 from", addCalendarDays(local(2026, 10, 26), 7), local(2026, 11, 2));
assertMidnight("fall wk2 to", addCalendarDays(local(2026, 10, 26), 13), local(2026, 11, 8));
assertMidnight("spring wk2 from", addCalendarDays(local(2027, 3, 8), 7), local(2027, 3, 15));
assertMidnight("spring wk2 to", addCalendarDays(local(2027, 3, 8), 13), local(2027, 3, 21));
// CFA final-row cap shape: min(examStart, start + w*7 - 1 calendar day).
{
  const start = local(2026, 10, 26);
  const end = local(2026, 11, 9);
  assertMidnight("cfa capped to", Math.min(end, addCalendarDays(start, 2 * 7 - 1)), local(2026, 11, 8));
  assertMidnight("cfa end-capped to", Math.min(end, addCalendarDays(start, 3 * 7 - 1)), end);
}

// --- daysUntil semantics (calendarDaysBetween on local dates). ---
assert.equal(calendarDaysBetween(local(2026, 10, 24), local(2026, 11, 9)), 16, "fall span");
assert.equal(calendarDaysBetween(local(2026, 11, 1), local(2026, 11, 2)), 1, "fall-back tomorrow");
assert.equal(calendarDaysBetween(local(2027, 3, 6), local(2027, 3, 22)), 16, "spring span");
assert.equal(calendarDaysBetween(local(2027, 3, 14), local(2027, 3, 15)), 1, "spring tomorrow");
assert.equal(calendarDaysBetween(local(2027, 3, 22), local(2027, 3, 6)), -16, "past spring");
assert.equal(calendarDaysBetween(local(2026, 11, 9), local(2026, 10, 24)), -16, "past fall");
assert.equal(calendarDaysBetween(local(2026, 12, 30), local(2026, 12, 30)), 0, "same day");
assert.equal(calendarDaysBetween(local(2028, 2, 28), local(2028, 3, 1)), 2, "leap span");
assert.equal(calendarDaysBetween(local(2028, 2, 29), local(2028, 3, 1)), 1, "leap day");
assert.equal(calendarDaysBetween(local(2026, 12, 31), local(2027, 1, 1)), 1, "year boundary");
// Near-midnight: time-of-day must not move the count (page normalises
// both sides to local midnight; the helper reads local dates only).
assert.equal(calendarDaysBetween(local(2026, 10, 24, 23, 59, 59, 999), local(2026, 11, 9)), 16,
  "near-midnight fall");
assert.equal(calendarDaysBetween(local(2027, 3, 6, 0, 0, 0, 1), local(2027, 3, 22)), 16,
  "near-midnight spring");
assert.equal(calendarDaysBetween(local(2026, 11, 1, 1, 30), local(2026, 11, 2)), 1,
  "repeated fall-back hour");
assert.equal(calendarDaysBetween(local(2026, 11, 1, 1, 30) + 3600000, local(2026, 11, 2)), 1,
  "repeated fall-back hour, second pass");

// --- Sweep: row offsets around both transitions stay at midnight and
// exactly offset calendar days out; day counts are exact inverses. ---
for (const [y, m, d] of [[2026, 10, 20], [2027, 3, 1], [2028, 2, 20], [2026, 12, 20]]) {
  for (let offset = 0; offset < 30; offset++) {
    const start = new Date(y, m - 1, d + offset).getTime();
    for (const days of [0, 1, 6, 7, 13, 84, 365]) {
      const got = addCalendarDays(start, days);
      const g = new Date(got);
      assert.deepEqual([g.getHours(), g.getMinutes(), g.getSeconds()], [0, 0, 0],
        `sweep midnight ${new Date(start)} +${days}d`);
      assert.equal(calendarDaysBetween(start, got), days,
        `sweep count ${new Date(start)} +${days}d`);
      assert.equal(calendarDaysBetween(got, start), -days,
        `sweep inverse ${new Date(start)} +${days}d`);
    }
  }
}

// --- Source guard: every plan-row / daysUntil site uses the helpers.
// (Flashcard/bite due instants keep fixed-ms elapsed-time math — they
// are compared against Date.now(), not displayed as calendar dates.) ---
{
  const page = fs.readFileSync(path.join(ROOT, "app/app/page.tsx"), "utf8");
  for (const old of [
    "Math.ceil((target.getTime() - now.getTime()) / 86400000)",
    "start.getTime() + dayOffset * 86400000",
    "start.getTime() + (dayOffset + 6) * 86400000",
    "Math.ceil((end.getTime() - start.getTime()) / 86400000)",
    "start.getTime() + (w - 1) * 7 * 86400000",
    "start.getTime() + w * 7 * 86400000 - 86400000",
  ]) {
    assert.ok(!page.includes(old), `page.tsx no longer contains: ${old}`);
  }
  assert.ok(page.includes("return calendarDaysBetween(now.getTime(), target.getTime());"),
    "daysUntil uses calendarDaysBetween");
  assert.ok(page.includes("Math.max(1, calendarDaysBetween(start.getTime(), end.getTime()))"),
    "CFA totalDays uses calendarDaysBetween");
  const rowUses = page.match(/addCalendarDays\(start\.getTime\(\)/g) ?? [];
  assert.equal(rowUses.length, 6, "all six plan-row from/to sites use addCalendarDays");
}

console.log("plan-row-dst OK");
