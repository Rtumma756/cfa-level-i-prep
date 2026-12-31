// Personalized study scheduling + readiness forecasts — Priority 5 (Dec 2, 2026).
//
// The schedule is built from the learner's actual state — exam date,
// measured mastery per topic, due spaced reviews, and notebook
// mistakes — and tells them what to study on which day up to the
// exam, weakest topics and due reviews first. The forecast projects
// where readiness is heading at the observed pace and says plainly
// what it is based on: a projection, never a guarantee.
//
// Pure functions only: no React, no storage, no Date except the `now`
// the caller passes in, so the schedule and the forecast are exactly
// testable. Nothing new is stored — both are derived from the records
// P1–P4 already keep.

import { MASTERY_MASTERED_PCT, MASTERY_FULL_RAMP } from "./mastery";

/** Study days run Monday–Saturday; Sunday is a rest day. */
export const SCHEDULE_REST_WEEKDAY = 0;
/** Every 5th study day that is not already a review or mock day is a spaced-review day. */
export const SCHEDULE_REVIEW_EVERY_NTH_DAY = 5;
/** The timed mock lands about 70% of the way through the plan. */
export const SCHEDULE_MOCK_AT_FRACTION = 0.7;
/** Readiness 80 is the "ready" line, same as the readiness verdict. */
export const FORECAST_READY_SCORE = 80;
/** Below this many answered questions, no pace can be measured. */
export const FORECAST_MIN_ANSWERS = 10;

function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Calendar-day arithmetic, never fixed 24h steps: across a DST
 * transition a local day is 23 or 25 hours, so adding a fixed day of
 * milliseconds to local midnight lands at 01:00 (spring-forward) or
 * 23:00 the prior day (fall-back) and shifts/duplicates every later
 * study and rest day. Exported for the page's plan-row week dates,
 * which step from the same local-midnight start.
 */
export function addCalendarDays(ms: number, days: number): number {
  const d = new Date(ms);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

/** Whole calendar days from a's local date to b's (DST-safe).
 * Exported for the page's daysUntil / CFA totalDays counts, where
 * ceil(ms/86400000) overcounted across fall-back. */
export function calendarDaysBetween(aMs: number, bMs: number): number {
  const a = new Date(aMs);
  const b = new Date(bMs);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

/**
 * Non-CFA plan target: local midnight exactly `totalDays` calendar
 * days after today — the same shape as the CFA exam-window target
 * (examStart at local midnight), and the day after the last plan row
 * (plan rows start at today's local midnight). Never
 * `now + totalDays * 86400000`: fixed 24h steps from the current
 * wall-clock time land an hour off across a DST transition, and near
 * midnight that shifts the displayed plan-end date (and daysToExam /
 * study-day count) a whole day — early across fall-back (00:30 +
 * 16 fixed days = 23:30 the day before the intended date), late
 * across spring-forward (23:30 + 16 fixed days = 00:30 the day
 * after).
 */
export function planTargetMs(nowMs: number, totalDays: number): number {
  return addCalendarDays(startOfDay(nowMs), totalDays);
}

/**
 * How much a topic needs study days. A measured topic below 80% needs
 * its gap in mastery points; an unmeasured topic needs measuring, but
 * a measured weak area outranks it, so it counts as a fixed 30 — less
 * than any real gap worth worrying about, more than a nearly-there
 * area. A mastered topic needs nothing.
 */
export function topicGap(masteryPct: number, measured: boolean): number {
  if (!measured) return 30;
  return Math.max(0, MASTERY_MASTERED_PCT - masteryPct);
}

export interface ScheduleTopicInput {
  id: string;
  name: string;
  short: string;
  masteryPct: number;
  accuracy: number | null;
  total: number;
  measured: boolean;
  /** Notebook mistakes in this topic. */
  mistakes: number;
  /** Bank questions never attempted in this topic. */
  unanswered: number;
  trend: "improving" | "worsening" | "flat" | null;
}

export interface DueReviewInput {
  topicId: string;
  dueAt: number;
}

export interface BuildScheduleInput {
  topics: ScheduleTopicInput[];
  /** One entry per scheduled review question (dueAt is its due date). */
  dueReviews: DueReviewInput[];
  /** Start of the exam window (CFA), or the plan end date (other exams). */
  examStartMs: number;
  now: number;
}

export interface StudyDayTopic {
  id: string;
  name: string;
  short: string;
  /** How many items this day works on (review days). */
  count: number;
}

export type StudyDayKind = "drill" | "measure" | "review" | "mock";

export interface StudyDay {
  /** Start of the day (local midnight). */
  dateMs: number;
  kind: StudyDayKind;
  topics: StudyDayTopic[];
  focus: string;
  why: string;
}

export interface StudySchedule {
  examStartMs: number;
  daysToExam: number;
  /** Study days in the plan (rest days excluded). */
  studyDays: number;
  restDays: number;
  days: StudyDay[];
  /** Study days allocated per topic id. */
  topicDays: Record<string, number>;
  /** Each topic's share of the topic days, 0..1 (for the forecast). */
  topicShares: Record<string, number>;
  /** Re-tests due inside the plan window. */
  dueReviewCount: number;
  /** The timed mock day (~70%), or null when the plan is too short. */
  mockDayMs: number | null;
  finalMockDayMs: number | null;
  /** Set when no schedule can be built (exam too close or passed). */
  note: string | null;
}

/** Study-day starts: tomorrow through the day before the exam, Sundays off. */
function studyDayStarts(now: number, examStartMs: number): number[] {
  const first = addCalendarDays(startOfDay(now), 1);
  const last = startOfDay(examStartMs);
  const days: number[] = [];
  for (let t = first; t < last; t = addCalendarDays(t, 1)) {
    if (new Date(t).getDay() !== SCHEDULE_REST_WEEKDAY) days.push(t);
  }
  return days;
}

function countRestDays(now: number, examStartMs: number): number {
  const first = addCalendarDays(startOfDay(now), 1);
  const last = startOfDay(examStartMs);
  let n = 0;
  for (let t = first; t < last; t = addCalendarDays(t, 1)) {
    if (new Date(t).getDay() === SCHEDULE_REST_WEEKDAY) n += 1;
  }
  return n;
}

/**
 * Split `total` days across topics by gap share (largest remainder,
 * so the split always adds up exactly). Every topic with a gap gets
 * at least one day when there are enough days; when there are fewer
 * days than topics that need one, the highest-gap topics get a day
 * each and the rest wait.
 */
export function allocateDays(
  total: number,
  gaps: { id: string; gap: number }[]
): Record<string, number> {
  const out: Record<string, number> = {};
  const withGap = gaps
    .filter((g) => g.gap > 0)
    .sort((a, b) => b.gap - a.gap || a.id.localeCompare(b.id));
  if (withGap.length === 0 || total <= 0) return out;
  if (total < withGap.length) {
    for (const g of withGap.slice(0, total)) out[g.id] = 1;
    return out;
  }
  const sum = withGap.reduce((a, g) => a + g.gap, 0);
  const rows = withGap.map((g) => {
    const raw = (g.gap / sum) * total;
    return { id: g.id, floor: Math.floor(raw), frac: raw - Math.floor(raw), gap: g.gap };
  });
  let assigned = 0;
  for (const r of rows) {
    out[r.id] = r.floor;
    assigned += r.floor;
  }
  // Largest remainder for the days the floors did not hand out.
  const byFrac = [...rows].sort((a, b) => b.frac - a.frac || b.gap - a.gap);
  let i = 0;
  while (assigned < total && i < byFrac.length) {
    out[byFrac[i].id] += 1;
    assigned += 1;
    i += 1;
  }
  // Every gap topic gets at least one day: take from the largest
  // quota (never below 1 itself) until all are covered.
  for (const r of rows) {
    if (out[r.id] > 0) continue;
    const donor = [...rows]
      .filter((x) => out[x.id] > 1)
      .sort((a, b) => out[b.id] - out[a.id])[0];
    if (!donor) break;
    out[donor.id] -= 1;
    out[r.id] = 1;
  }
  return out;
}

/**
 * Order topic days weakest-first in rotation: cycle through the
 * topics by gap order, one day each pass, until every quota is spent
 * — the weakest area appears most often without blocking the plan in
 * long runs of one topic.
 */
export function orderTopicDays(quotas: Record<string, number>, order: string[]): string[] {
  const remaining = { ...quotas };
  const out: string[] = [];
  let progress = true;
  while (progress) {
    progress = false;
    for (const id of order) {
      if ((remaining[id] ?? 0) > 0) {
        out.push(id);
        remaining[id] -= 1;
        progress = true;
      }
    }
  }
  return out;
}

export function buildStudySchedule(input: BuildScheduleInput): StudySchedule {
  const { topics, dueReviews, examStartMs, now } = input;
  const daysToExam = Math.max(0, calendarDaysBetween(now, examStartMs));
  const dayStarts = studyDayStarts(now, examStartMs);
  const restDays = countRestDays(now, examStartMs);
  const empty: StudySchedule = {
    examStartMs,
    daysToExam,
    studyDays: 0,
    restDays,
    days: [],
    topicDays: {},
    topicShares: {},
    dueReviewCount: 0,
    mockDayMs: null,
    finalMockDayMs: null,
    note: null,
  };
  if (dayStarts.length === 0) {
    empty.note =
      daysToExam <= 0
        ? "The exam date has passed — pick a later window to build a plan."
        : "The exam is tomorrow — no full study days left. Use the Next session card and the review drill.";
    return empty;
  }

  const byId = new Map(topics.map((t) => [t.id, t]));
  const daySet = new Set(dayStarts);
  const examDay = startOfDay(examStartMs);

  // ---- mock days: timed mock ~70% through, final mock on the last day.
  const n = dayStarts.length;
  const finalMockIdx = n - 1;
  const timedMockIdx =
    n >= 7 ? Math.min(Math.round(SCHEDULE_MOCK_AT_FRACTION * (n - 1)), n - 2) : -1;
  const kindOf = new Map<number, StudyDayKind>();
  const dayTopics = new Map<number, StudyDayTopic[]>();
  if (timedMockIdx >= 0) kindOf.set(dayStarts[timedMockIdx], "mock");
  kindOf.set(dayStarts[finalMockIdx], "mock");

  // ---- due spaced reviews: one review day per due date, topics merged.
  const dueByDay = new Map<number, Map<string, number>>();
  let dueReviewCount = 0;
  for (const r of dueReviews) {
    let d = startOfDay(r.dueAt);
    if (d < dayStarts[0]) d = dayStarts[0]; // already due: first study day
    while (!daySet.has(d) && d < examDay) d = addCalendarDays(d, 1); // a Sunday due date moves to Monday
    if (d >= examDay) continue; // due after the exam: outside the plan
    dueReviewCount += 1;
    const perTopic = dueByDay.get(d) ?? new Map<string, number>();
    perTopic.set(r.topicId, (perTopic.get(r.topicId) ?? 0) + 1);
    dueByDay.set(d, perTopic);
  }
  for (const [d, perTopic] of dueByDay) {
    const list: StudyDayTopic[] = [...perTopic.entries()]
      .map(([id, count]) => {
        const t = byId.get(id);
        return { id, name: t?.name ?? id, short: t?.short ?? id, count };
      })
      .sort((a, b) => b.count - a.count);
    if (kindOf.get(d) === "mock") {
      // A review falls on a mock day: the mock stays, the review rides along.
      dayTopics.set(d, list);
    } else {
      kindOf.set(d, "review");
      dayTopics.set(d, list);
    }
  }

  // ---- every 5th study day is a spaced-review day.
  dayStarts.forEach((d, i) => {
    if ((i + 1) % SCHEDULE_REVIEW_EVERY_NTH_DAY === 0 && !kindOf.has(d)) {
      kindOf.set(d, "review");
    }
  });

  // ---- topic days: the days left, split by gap, weakest first.
  const topicDayStarts = dayStarts.filter((d) => !kindOf.has(d));
  const gaps = topics.map((t) => ({ id: t.id, gap: topicGap(t.masteryPct, t.measured) }));
  const quotas = allocateDays(topicDayStarts.length, gaps);
  const gapOrder = [...topics]
    .sort((a, b) => topicGap(b.masteryPct, b.measured) - topicGap(a.masteryPct, a.measured))
    .map((t) => t.id)
    .filter((id) => (quotas[id] ?? 0) > 0);
  const seq = orderTopicDays(quotas, gapOrder);
  // Everything measured is mastered and there is nothing to allocate:
  // keep the lowest-mastered area warm instead of leaving blank days.
  const lowestMastered =
    topics.filter((t) => t.measured && t.masteryPct >= MASTERY_MASTERED_PCT).sort((a, b) => a.masteryPct - b.masteryPct)[0] ?? null;
  topicDayStarts.forEach((d, i) => {
    const tid = seq[i];
    if (tid !== undefined) {
      const t = byId.get(tid)!;
      kindOf.set(d, t.measured ? "drill" : "measure");
      dayTopics.set(d, [{ id: t.id, name: t.name, short: t.short, count: 1 }]);
    } else if (lowestMastered) {
      kindOf.set(d, "drill");
      dayTopics.set(d, [
        { id: lowestMastered.id, name: lowestMastered.name, short: lowestMastered.short, count: 1 },
      ]);
    } else {
      kindOf.set(d, "review");
    }
  });

  const totalTopicDays = Object.values(quotas).reduce((a, b) => a + b, 0);
  const topicShares: Record<string, number> = {};
  for (const [id, days] of Object.entries(quotas)) {
    topicShares[id] = totalTopicDays > 0 ? days / totalTopicDays : 0;
  }

  const days: StudyDay[] = dayStarts.map((d) => {
    const kind = kindOf.get(d) ?? "review";
    const ts = dayTopics.get(d) ?? [];
    if (kind === "mock") {
      const isFinal = d === dayStarts[finalMockIdx];
      const dueBit =
        ts.length > 0
          ? ` + review ${ts.reduce((a, t) => a + t.count, 0)} due question${ts.reduce((a, t) => a + t.count, 0) === 1 ? "" : "s"}`
          : "";
      return {
        dateMs: d,
        kind,
        topics: ts,
        focus: isFinal
          ? `Final mock exam + light review of your weakest topics${dueBit}`
          : `Timed mock exam + review of wrong answers${dueBit}`,
        why: isFinal
          ? "The last study day before the exam — a full mock at exam pace, then only light review."
          : "About 70% of the way through — a timed mock shows your real weak spots while there is still time to fix them.",
      };
    }
    if (kind === "review") {
      if (ts.length > 0) {
        return {
          dateMs: d,
          kind,
          topics: ts,
          focus: `Review: ${ts.map((t) => `${t.count} ${t.short}`).join(" + ")} — due for spaced re-test`,
          why: "These were missed before. Answering them right now is what makes the knowledge stick.",
        };
      }
      return {
        dateMs: d,
        kind,
        topics: [],
        focus: "Spaced review — revisit your weakest topics + flashcards",
        why: "Every fifth study day is a review day: revisit, don't just push forward.",
      };
    }
    const t = byId.get(ts[0]?.id ?? "")!;
    if (kind === "measure") {
      const needed = Math.max(0, 5 - t.total);
      return {
        dateMs: d,
        kind,
        topics: ts,
        focus: `Measure ${t.short} — answer ${needed} more question${needed === 1 ? "" : "s"} so mastery appears`,
        why: `No mastery reading yet — ${t.total} answered${t.mistakes > 0 ? `, ${t.mistakes} mistake${t.mistakes === 1 ? "" : "s"} in the notebook` : ""}${t.unanswered > 0 ? `, ${t.unanswered} unanswered` : ""}.`,
      };
    }
    return {
      dateMs: d,
      kind,
      topics: ts,
      focus: `${t.short}: drill + guide — ${t.name}`,
      why: `Mastery ${t.masteryPct}% on ${t.total} answers${t.mistakes > 0 ? ` · ${t.mistakes} mistake${t.mistakes === 1 ? "" : "s"} in the notebook` : ""}${t.unanswered > 0 ? ` · ${t.unanswered} unanswered` : ""}.`,
    };
  });

  return {
    examStartMs,
    daysToExam,
    studyDays: dayStarts.length,
    restDays,
    days,
    topicDays: quotas,
    topicShares,
    dueReviewCount,
    mockDayMs: timedMockIdx >= 0 ? dayStarts[timedMockIdx] : null,
    finalMockDayMs: dayStarts[finalMockIdx],
    note: null,
  };
}

// ---------------------------------------------------------------------------
// Readiness forecast
// ---------------------------------------------------------------------------

export interface ForecastTopicInput {
  id: string;
  name: string;
  short: string;
  masteryPct: number;
  accuracy: number | null;
  total: number;
  measured: boolean;
  trend: "improving" | "worsening" | "flat" | null;
  /** Share of the topic days in the schedule, 0..1. */
  share: number;
}

export interface ForecastInput {
  now: number;
  examStartMs: number;
  currentReadiness: number;
  /** Current points in each readiness component (sum ≈ currentReadiness). */
  parts: { coverage: number; hours: number; accuracy: number; mock: number };
  totalAnswers: number;
  correctAnswers: number;
  /** Observed questions a day, or null when no dated attempts exist. */
  answersPerDay: number | null;
  /** Days of dated activity the pace is measured over, or null. */
  activeDays: number | null;
  hoursPerWeek: number;
  targetHours: number;
  hoursLogged: number;
  topics: ForecastTopicInput[];
  /** Day the timed mock happens (mock points arrive then), or null. */
  mockDayMs: number | null;
}

export interface TopicForecast {
  id: string;
  name: string;
  short: string;
  /** New answers needed to reach 80% mastery, or null when accuracy
   *  must rise first and the trend is not improving. */
  answersNeeded: number | null;
  daysNeeded: number | null;
  readyByMs: number | null;
  note: string;
}

export interface ReadinessForecast {
  verdict: "on-track" | "behind" | "not-enough-data";
  /** First day the projection reaches 80, or null. */
  readyByMs: number | null;
  /** Projected readiness on exam day, 0..100. */
  projectedAtExam: number;
  perTopic: TopicForecast[];
  /** Short names of topics with no ready date (accuracy must rise
   *  first) — the score can still reach 80, but these areas have no
   *  date, and the UI must say so next to the verdict. */
  blockedTopics: string[];
  /** One plain sentence on what the projection is based on. */
  basis: string;
  /** The assumptions, in plain words — a forecast is a projection, never a promise. */
  assumptions: string[];
}

/**
 * The accuracy assumed for new answers when projecting a topic to
 * mastery. 80% when the topic is already at or above 80% (hold it);
 * 90% when it is below 80% but the trend is improving (the accuracy
 * itself must rise, and 80% on new answers would only approach 80%
 * asymptotically, never reach it); null when it is below 80% and not
 * improving — no improvement can be projected.
 */
export function assumedNewAccuracy(t: {
  accuracy: number | null;
  total: number;
  trend: "improving" | "worsening" | "flat" | null;
}): number | null {
  if (t.total === 0) return 0.8;
  if (t.accuracy !== null && t.accuracy >= 0.8) return 0.8;
  if (t.trend === "improving") return 0.9;
  return null;
}

/**
 * New answers a topic needs to reach 80% mastery, solved exactly:
 * the smallest n where accuracy after n new answers at the assumed
 * accuracy, damped by the 10-answer ramp, reaches 80%. A topic at
 * 80%+ accuracy needs only the answers to reach 10. Below 80%
 * accuracy with no improving trend, no number can be projected.
 */
export function answersNeededToMaster(t: {
  masteryPct: number;
  accuracy: number | null;
  total: number;
  trend: "improving" | "worsening" | "flat" | null;
}): number | null {
  if (t.masteryPct >= MASTERY_MASTERED_PCT) return 0;
  const p = assumedNewAccuracy(t);
  if (p === null) return null;
  const correct = (t.accuracy ?? 0) * t.total;
  for (let n = 0; n <= 500; n++) {
    const total = t.total + n;
    const acc = total === 0 ? p : (correct + p * n) / total;
    const ramp = Math.min(total / MASTERY_FULL_RAMP, 1);
    // 1e-9: the boundary is exact in decimal (e.g. 22.4/28 = 0.8),
    // and binary floating point lands a hair below it.
    if (acc * ramp >= 0.8 - 1e-9) return n;
  }
  return null;
}

function topicForecastNote(
  t: ForecastTopicInput,
  answersNeeded: number | null,
  daysNeeded: number | null
): string {
  if (answersNeeded === 0) return `Mastered already — ${t.masteryPct}%.`;
  if (answersNeeded !== null) {
    if (daysNeeded === null) {
      return `Needs ${answersNeeded} more answer${answersNeeded === 1 ? "" : "s"} at 80%+ accuracy — no study days scheduled for this area.`;
    }
    return `Needs ${answersNeeded} more answer${answersNeeded === 1 ? "" : "s"} at 80%+ accuracy — about ${daysNeeded} day${daysNeeded === 1 ? "" : "s"} at your pace.`;
  }
  if (t.accuracy !== null) {
    return `Accuracy is ${Math.round(t.accuracy * 100)}% — it must rise above 80% before a date can be projected.`;
  }
  return "No answers yet — 10 answers at 80%+ accuracy would measure it.";
}

export function forecastReadiness(input: ForecastInput): ReadinessForecast {
  const {
    now,
    examStartMs,
    currentReadiness,
    parts,
    totalAnswers,
    answersPerDay,
    activeDays,
    hoursPerWeek,
    targetHours,
    hoursLogged,
    topics,
    mockDayMs,
  } = input;

  const totalDays = Math.max(0, calendarDaysBetween(now, examStartMs));
  const todayStart = startOfDay(now);
  const paceKnown = answersPerDay !== null && answersPerDay > 0 && totalAnswers >= FORECAST_MIN_ANSWERS;

  // Per-topic ready dates from the mastery model.
  const perTopic: TopicForecast[] = topics.map((t) => {
    const need = answersNeededToMaster(t);
    const perDay = (answersPerDay ?? 0) * t.share;
    const daysNeeded = need === null || perDay <= 0 ? null : Math.ceil(need / perDay);
    return {
      id: t.id,
      name: t.name,
      short: t.short,
      answersNeeded: need,
      daysNeeded,
      readyByMs: need === 0 ? todayStart : daysNeeded === null ? null : addCalendarDays(todayStart, daysNeeded),
      note: topicForecastNote(t, need, daysNeeded),
    };
  });

  // Day-by-day projection of the readiness score. Accuracy grows as
  // new answers arrive (at each topic's current accuracy until it
  // masters, 80% after); coverage finishes evenly across the plan;
  // hours accrue at the set weekly pace; mock points arrive on the
  // timed-mock day, assuming the mock hits the benchmark.
  const baseCorrect = topics.reduce(
    (a, t) => a + (t.accuracy ?? 0) * t.total,
    0
  );
  const baseTotal = topics.reduce((a, t) => a + t.total, 0);
  const overallAcc0 = baseTotal > 0 ? baseCorrect / baseTotal : 0.8;

  function readinessAt(day: number): number {
    const elapsed = Math.min(day, totalDays);
    const newAnswers = (answersPerDay ?? 0) * elapsed;
    let correct = baseCorrect;
    let allocated = 0;
    for (const t of topics) {
      const shareAnswers = (answersPerDay ?? 0) * t.share * elapsed;
      allocated += shareAnswers;
      const need = answersNeededToMaster(t);
      const acc0 = t.accuracy ?? 0.8;
      if (need === null) {
        correct += shareAnswers * acc0;
      } else {
        const before = Math.min(shareAnswers, need);
        const after = Math.max(0, shareAnswers - need);
        correct += before * acc0 + after * (assumedNewAccuracy(t) ?? 0.8);
      }
    }
    // Answers on review and mock days are not allocated to a topic:
    // they count at the overall accuracy so far.
    const unallocated = Math.max(0, newAnswers - allocated);
    correct += unallocated * overallAcc0;
    const total = baseTotal + newAnswers;
    const acc = total > 0 ? correct / total : 0;
    const ramp = Math.min(total / MASTERY_FULL_RAMP, 1);
    const accPts = acc * 20 * ramp;
    const coveragePts =
      totalDays > 0
        ? parts.coverage + (40 - parts.coverage) * (elapsed / totalDays)
        : parts.coverage;
    const hoursPts =
      targetHours > 0
        ? (Math.min(targetHours, hoursLogged + hoursPerWeek * (elapsed / 7)) / targetHours) * 25
        : parts.hours;
    const mockPts =
      mockDayMs !== null && addCalendarDays(todayStart, elapsed) >= startOfDay(mockDayMs)
        ? 15
        : parts.mock;
    return Math.min(100, Math.round(coveragePts + hoursPts + accPts + mockPts));
  }

  let readyByMs: number | null = null;
  if (currentReadiness >= FORECAST_READY_SCORE) {
    readyByMs = todayStart;
  } else if (paceKnown && totalDays > 0) {
    for (let d = 1; d <= totalDays; d += 1) {
      if (readinessAt(d) >= FORECAST_READY_SCORE) {
        readyByMs = addCalendarDays(todayStart, d);
        break;
      }
    }
  }
  const projectedAtExam = totalDays > 0 ? readinessAt(totalDays) : currentReadiness;

  const verdict: ReadinessForecast["verdict"] =
    currentReadiness >= FORECAST_READY_SCORE
      ? "on-track"
      : !paceKnown
        ? "not-enough-data"
        : readyByMs !== null
          ? "on-track"
          : "behind";

  const paceBit =
    answersPerDay !== null && activeDays !== null
      ? `Based on ${totalAnswers} questions answered over the last ${activeDays} day${activeDays === 1 ? "" : "s"} (about ${answersPerDay.toFixed(1)} a day), ${hoursLogged} of ${targetHours} study hours logged, and ${Math.round(parts.coverage)}/40 coverage points so far.`
      : `Based on ${totalAnswers} questions answered and ${hoursLogged} of ${targetHours} study hours logged — with no dated attempts yet, no daily pace can be measured, so no date is projected.`;

  const assumptions: string[] = [
    "A forecast is a projection, not a promise — a slow week moves the date.",
    "Sundays are rest days; the plan runs to the exam date.",
    "The remaining guides are finished evenly across the plan, so coverage reaches full marks by the exam.",
    "The timed mock hits the benchmark — a mock below it adds no mock points.",
  ];
  if (paceKnown) {
    assumptions.unshift(
      `Assumes you keep answering about ${answersPerDay!.toFixed(1)} questions a day and hold 80% accuracy on new answers once an area is mastered.`
    );
  }

  return {
    verdict,
    readyByMs,
    projectedAtExam,
    perTopic,
    blockedTopics: perTopic.filter((t) => t.answersNeeded === null).map((t) => t.short),
    basis: paceBit,
    assumptions,
  };
}
