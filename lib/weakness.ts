// Topic weakness analysis — Priority 3 (Dec 2, 2026).
//
// Mastery (P1) says HOW weak a topic is; this says WHY. It reuses the
// existing records only — the bank verdicts (practice), the rotation
// history (seen: last attempt + wrong), and the review schedule
// (reviews) — nothing new is stored.
//
// One honesty limit, stated in the UI: the bank carries no per-concept
// tag on questions (only the Databricks sections carry a concept
// ladder), so "which concepts are missed most" is answered with what
// the bank can actually prove — the missed questions themselves,
// ranked by how persistent the miss is (a failed re-test outranks a
// first miss), plus the accuracy split by question type (MCQ vs
// free-text) and by difficulty (easy foundations / medium application /
// hard edge cases and traps). A question answered in the bank list
// carries no attempt date, so the trend treats undated answers as
// earlier than any dated attempt.
//
// Pure functions only: no React, no storage, no Date except the `now`
// the caller passes in, so the analysis is exactly testable.

export type WeaknessDifficulty = "easy" | "medium" | "hard" | "untagged";

export interface WeaknessQuestion {
  id: number;
  topic: string;
  type?: "mcq" | "free";
  difficulty?: "easy" | "medium" | "hard";
  question: string;
}

export interface AccCount {
  correct: number;
  total: number;
  /** Rounded accuracy 0..100, or null when nothing was answered. */
  pct: number | null;
}

export function accPct(correct: number, total: number): number | null {
  return total > 0 ? Math.round((correct / total) * 100) : null;
}

function emptyAcc(): AccCount {
  return { correct: 0, total: 0, pct: null };
}

export interface TypeBreakdown {
  mcq: AccCount;
  free: AccCount;
}

/** Accuracy split by question type: multiple-choice vs free-text. */
export function typeBreakdown(
  questions: WeaknessQuestion[],
  practice: Record<string, boolean>
): TypeBreakdown {
  const out: TypeBreakdown = { mcq: emptyAcc(), free: emptyAcc() };
  for (const q of questions) {
    const v = practice[String(q.id)];
    if (v === undefined) continue;
    const slot = (q.type ?? "mcq") === "free" ? out.free : out.mcq;
    slot.total += 1;
    if (v) slot.correct += 1;
  }
  out.mcq.pct = accPct(out.mcq.correct, out.mcq.total);
  out.free.pct = accPct(out.free.correct, out.free.total);
  return out;
}

export type DifficultyBreakdown = Record<WeaknessDifficulty, AccCount>;

/** Accuracy split by difficulty level; untagged = the bank never tagged it. */
export function difficultyBreakdown(
  questions: WeaknessQuestion[],
  practice: Record<string, boolean>
): DifficultyBreakdown {
  const out: DifficultyBreakdown = {
    easy: emptyAcc(),
    medium: emptyAcc(),
    hard: emptyAcc(),
    untagged: emptyAcc(),
  };
  for (const q of questions) {
    const v = practice[String(q.id)];
    if (v === undefined) continue;
    const level = q.difficulty ?? "untagged";
    out[level].total += 1;
    if (v) out[level].correct += 1;
  }
  for (const level of ["easy", "medium", "hard", "untagged"] as const) {
    out[level].pct = accPct(out[level].correct, out[level].total);
  }
  return out;
}

export interface MissedItem {
  id: number;
  question: string;
  type: "mcq" | "free";
  difficulty: WeaknessDifficulty;
  /** True when the most recent attempt was a failed spaced re-test. */
  failedRetest: boolean;
  /** Review stage (0 = 1 day, 1 = 3 days, 2 = 7 days), or null when the miss was never scheduled. */
  stage: 0 | 1 | 2 | null;
  /** Epoch ms the next re-test is due, or null when never scheduled. */
  dueAt: number | null;
  /** True when a scheduled re-test is due now. */
  due: boolean;
}

/**
 * Every question answered wrong in the topic, weakest first: a failed
 * re-test outranks a first miss, a re-test due now outranks one
 * scheduled for later, and the rest fall back to id order.
 */
export function missedItems(
  questions: WeaknessQuestion[],
  practice: Record<string, boolean>,
  reviews: Record<string, { stage: 0 | 1 | 2; dueAt: number; failedRetest: boolean }>,
  now: number = Date.now()
): MissedItem[] {
  const out: MissedItem[] = [];
  for (const q of questions) {
    if (practice[String(q.id)] !== false) continue;
    const r = reviews[String(q.id)];
    out.push({
      id: q.id,
      question: q.question,
      type: (q.type ?? "mcq") === "free" ? "free" : "mcq",
      difficulty: q.difficulty ?? "untagged",
      failedRetest: r?.failedRetest ?? false,
      stage: r ? r.stage : null,
      dueAt: r ? r.dueAt : null,
      due: r ? r.dueAt <= now : false,
    });
  }
  out.sort((a, b) => {
    if (a.failedRetest !== b.failedRetest) return a.failedRetest ? -1 : 1;
    if (a.due !== b.due) return a.due ? -1 : 1;
    const da = a.dueAt ?? Infinity;
    const db = b.dueAt ?? Infinity;
    if (da !== db) return da - db;
    return a.id - b.id;
  });
  return out;
}

export interface WeakestLevel {
  level: WeaknessDifficulty;
  correct: number;
  total: number;
  pct: number;
}

/**
 * The lowest-accuracy difficulty level with at least 2 answers.
 * Levels with fewer answers say nothing reliable, so they are skipped;
 * null when no level qualifies.
 */
export function weakestLevel(byDifficulty: DifficultyBreakdown): WeakestLevel | null {
  let best: WeakestLevel | null = null;
  for (const level of ["easy", "medium", "hard", "untagged"] as const) {
    const s = byDifficulty[level];
    if (s.total < 2 || s.pct === null) continue;
    if (!best || s.pct < best.pct) best = { level, correct: s.correct, total: s.total, pct: s.pct };
  }
  return best;
}

export interface TopicTrend {
  direction: "improving" | "worsening" | "flat";
  recentPct: number;
  earlierPct: number;
  recentN: number;
  earlierN: number;
}

/**
 * Trend from the rotation history: the 5 most recently attempted
 * questions in the topic vs everything answered before them. Bank-only
 * answers carry no date and count as earlier. Needs 3+ attempts on
 * each side, and a 10-point gap to call it improving or worsening —
 * anything smaller is flat.
 */
export function topicTrend(
  questions: WeaknessQuestion[],
  practice: Record<string, boolean>,
  seen: Record<string, { last: number; wrong: boolean }>
): TopicTrend | null {
  const dated = questions
    .filter((q) => practice[String(q.id)] !== undefined)
    .map((q) => ({
      last: seen[String(q.id)]?.last ?? 0,
      right: practice[String(q.id)] === true,
    }))
    .sort((a, b) => b.last - a.last);
  const recent = dated.slice(0, 5);
  const earlier = dated.slice(5);
  if (recent.length < 3 || earlier.length < 3) return null;
  const recentPct = Math.round((recent.filter((r) => r.right).length / recent.length) * 100);
  const earlierPct = Math.round((earlier.filter((r) => r.right).length / earlier.length) * 100);
  const direction =
    recentPct - earlierPct >= 10 ? "improving" : earlierPct - recentPct >= 10 ? "worsening" : "flat";
  return { direction, recentPct, earlierPct, recentN: recent.length, earlierN: earlier.length };
}

export interface TopicWeakness {
  byType: TypeBreakdown;
  byDifficulty: DifficultyBreakdown;
  weakestLevel: WeakestLevel | null;
  missed: MissedItem[];
  trend: TopicTrend | null;
}

/** The full why-is-this-weak breakdown for one topic's questions. */
export function analyzeTopicWeakness(
  questions: WeaknessQuestion[],
  practice: Record<string, boolean>,
  seen: Record<string, { last: number; wrong: boolean }>,
  reviews: Record<string, { stage: 0 | 1 | 2; dueAt: number; failedRetest: boolean }>,
  now: number = Date.now()
): TopicWeakness {
  const byType = typeBreakdown(questions, practice);
  const byDifficulty = difficultyBreakdown(questions, practice);
  return {
    byType,
    byDifficulty,
    weakestLevel: weakestLevel(byDifficulty),
    missed: missedItems(questions, practice, reviews, now),
    trend: topicTrend(questions, practice, seen),
  };
}
