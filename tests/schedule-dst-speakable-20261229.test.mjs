// Exam Prep Dec 29 2026: schedule DST stepping + Genie speakable ranges.
// Run: TZ=America/Toronto node tests/schedule-dst-speakable-20261229.test.mjs
// (npm run test:dst-speakable sets the timezone — the DST defects only
// exist in a DST-observing local timezone.)
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { toSpeakableChunks, numberToWords } from "../lib/speakable.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

// lib/schedule.ts imports extensionless siblings, which Node ESM cannot
// resolve; transpile + CJS-evaluate it exactly like tests/regression/run.js.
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

const { buildStudySchedule } = loadTsModule("lib/schedule.ts");

const topic = {
  id: "ethics", name: "Ethical & Professional Standards", short: "Ethics",
  masteryPct: 50, accuracy: 0.5, total: 10, measured: true,
  mistakes: 0, unanswered: 10, trend: null,
};
const local = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime();

function assertPlan(label, sched, { studyDays, restDays, daysToExam }) {
  assert.equal(sched.daysToExam, daysToExam, `${label} daysToExam`);
  assert.equal(sched.studyDays, studyDays, `${label} studyDays`);
  assert.equal(sched.restDays, restDays, `${label} restDays`);
  const seen = new Set();
  for (const day of sched.days) {
    const d = new Date(day.dateMs);
    assert.equal(d.getHours(), 0, `${label}: ${d} is not local midnight`);
    assert.equal(d.getMinutes(), 0, `${label}: ${d} is not local midnight`);
    assert.notEqual(d.getDay(), 0, `${label}: Sunday ${d} is a study day`);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    assert.ok(!seen.has(key), `${label}: duplicate calendar day ${key}`);
    seen.add(key);
  }
}

// Fall-back: DST ends Sun Nov 1 2026 (25-hour day). Fixed 24h stepping
// from Oct 25 midnight lands at 23:00 the prior day from Nov 2 on,
// duplicating Sunday and shifting every later study/rest day; the
// 16-calendar-day span is 16d1h, so ceil(ms/DAY_MS) also said 17.
{
  const sched = buildStudySchedule({
    topics: [topic], dueReviews: [],
    now: local(2026, 10, 24), examStartMs: local(2026, 11, 9),
  });
  assertPlan("fall-back", sched, { studyDays: 12, restDays: 3, daysToExam: 16 });
  // A review due on the fall-back Sunday itself moves to Monday Nov 2
  // midnight — before the fix the 24h stepping never matched a study
  // day again and the review was silently dropped from the plan.
  const withDue = buildStudySchedule({
    topics: [topic],
    dueReviews: [{ topicId: "ethics", dueAt: local(2026, 11, 1, 10) }],
    now: local(2026, 10, 24), examStartMs: local(2026, 11, 9),
  });
  assert.equal(withDue.dueReviewCount, 1, "fall-back Sunday due review kept");
  const reviewDay = withDue.days.find((d) => d.topics.some((t) => t.count === 1) && d.kind === "review");
  assert.ok(reviewDay, "fall-back due review placed");
  assert.equal(reviewDay.dateMs, local(2026, 11, 2, 0), "due review on Mon Nov 2 midnight");
}

// Spring-forward: DST starts Sun Mar 14 2027 (23-hour day). Fixed 24h
// stepping shifts every later day to 01:00.
{
  const sched = buildStudySchedule({
    topics: [topic], dueReviews: [],
    now: local(2027, 3, 6), examStartMs: local(2027, 3, 22),
  });
  assertPlan("spring-forward", sched, { studyDays: 12, restDays: 3, daysToExam: 16 });
}

// Speakable: an unspaced ASCII hyphen between digits is a range, never
// subtraction (same defect fixed in InvestEasy 8805d6d; Exam's copy
// only handled en/em dashes).
assert.deepEqual(
  toSpeakableChunks("Yield 10-12% and price $172-179."),
  ["Yield ten to twelve percent and price one hundred and seventy two to one hundred and seventy nine dollars ."],
);
assert.deepEqual(
  toSpeakableChunks("Loss -$242.88 today."),
  ["Loss minus two hundred and forty two point eight eight dollars today."],
);
assert.deepEqual(toSpeakableChunks("Ratio 2.5:1."), ["Ratio two point five to one ."]);
assert.equal(numberToWords(1e-7), "zero point zero zero zero zero zero zero one");
// Guards: ISO dates and clock times are not ranges/ratios; a plain
// negative percent keeps its minus.
assert.deepEqual(
  toSpeakableChunks("On 2026-12-24 at 9:15, down -3%."),
  ["On two thousand twenty six twelve twenty four at nine : fifteen down minus three percent ."],
);

console.log("schedule-dst-speakable OK");
