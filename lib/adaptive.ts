// Adaptive question difficulty — Priority 7 (Dec 2, 2026).
//
// The drill adjusts to the learner: it starts near the learner's
// measured level for the topic (from mastery, Priority 1), then steps
// up after two right answers in a row and steps down after a miss, so
// the learner is always working at the edge of what they can do. The
// drill result shows the difficulty path taken and what it means.
//
// Mastery is the gate: a topic with fewer than 5 answers has no
// mastery reading ("Not enough data yet"), so its drills do not adapt —
// they measure first, exactly as Priority 1 designed. Adaptation
// applies to topic drills only. Timed mocks, full mocks and exam
// simulations stay fixed-format — exam conditions are fixed.
//
// Difficulty comes from the bank tag where it exists (Databricks is
// fully tagged). The legacy banks (CFA / CPA / CISM / CISSP) were
// never tagged, so an untagged question is placed by the learner's
// own history on it: missed before → hard for them, right before →
// easy for them, never seen → medium (unknown). That is the learner's
// demonstrated difficulty, stated plainly in the UI — never an
// invented tag. A question's effective level is derived at pick time
// from the live bank record, so it moves as the learner improves.
//
// Pure functions only: no React, no storage, no Date. The page owns
// the drill flow; this file owns the level math, the pick, and the
// path summary. Nothing new is stored.

import { pickFresh, type SeenMap } from "./states";

export type AdaptiveLevel = "easy" | "medium" | "hard";

/** The ladder, lowest first. */
export const ADAPTIVE_LEVELS: AdaptiveLevel[] = ["easy", "medium", "hard"];

export const ADAPTIVE_LEVEL_LABELS: Record<AdaptiveLevel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/** Consecutive right answers needed to step up one level. */
export const ADAPTIVE_STEP_UP_STREAK = 2;

/** Questions in an adaptive drill — the same size as a standard drill. */
export const ADAPTIVE_DRILL_SIZE = 5;

export function levelIndex(level: AdaptiveLevel): number {
  return ADAPTIVE_LEVELS.indexOf(level);
}

/**
 * Starting level from the damped mastery percentage (Priority 1):
 * mastered (80+) starts at Hard, nearly there (60–79) at Medium,
 * anything lower at Easy — foundations first.
 */
export function startLevel(masteryPct: number): AdaptiveLevel {
  if (masteryPct >= 80) return "hard";
  if (masteryPct >= 60) return "medium";
  return "easy";
}

/**
 * The effective level of one question for this learner. A bank tag
 * wins; an untagged question is placed by the learner's own verdict
 * on it in the bank record (state.practice): missed → hard, right →
 * easy, never attempted → medium (unknown). A level derived from
 * history is honest about the learner, not about the question — the
 * UI says so.
 */
export function effectiveLevel(
  q: { id: number | string; difficulty?: "easy" | "medium" | "hard" },
  practice: Record<string, boolean> = {}
): AdaptiveLevel {
  if (q.difficulty) return q.difficulty;
  const verdict = practice[String(q.id)];
  if (verdict === false) return "hard";
  if (verdict === true) return "easy";
  return "medium";
}

export type LevelMove = "up" | "down" | "stay";

export interface StepResult {
  level: AdaptiveLevel;
  streak: number;
  moved: LevelMove;
}

/**
 * One step of the ladder. A miss steps down one level (never below
 * Easy) and resets the streak. A right answer adds to the streak, and
 * at two in a row steps up one level (never above Hard) and resets
 * the streak — two more right are needed to step up again.
 */
export function stepLevel(
  current: AdaptiveLevel,
  streak: number,
  correct: boolean
): StepResult {
  const idx = levelIndex(current);
  if (!correct) {
    return idx === 0
      ? { level: current, streak: 0, moved: "stay" }
      : { level: ADAPTIVE_LEVELS[idx - 1], streak: 0, moved: "down" };
  }
  const nextStreak = streak + 1;
  if (nextStreak >= ADAPTIVE_STEP_UP_STREAK) {
    return idx === ADAPTIVE_LEVELS.length - 1
      ? { level: current, streak: 0, moved: "stay" }
      : { level: ADAPTIVE_LEVELS[idx + 1], streak: 0, moved: "up" };
  }
  return { level: current, streak: nextStreak, moved: "stay" };
}

/**
 * Pick the next question at the target level from the remaining pool,
 * freshest first (unseen → wrong → least-recently seen, the same
 * rotation the standard drill uses). Questions already presented in
 * this drill are excluded. When the target level is empty, fall back
 * to the nearest level — the lower one first, so a learner is never
 * jumped up a level for lack of questions.
 */
export function pickAdaptiveQuestion<T extends { id: number | string; difficulty?: "easy" | "medium" | "hard" }>(
  pool: T[],
  target: AdaptiveLevel,
  seen: SeenMap,
  practice: Record<string, boolean> = {},
  presentedIds: Set<string> = new Set()
): T | null {
  const remaining = pool.filter((q) => !presentedIds.has(String(q.id)));
  if (remaining.length === 0) return null;
  const targetIdx = levelIndex(target);
  // Target first, then the lower levels, then the higher ones.
  const levelOrder: AdaptiveLevel[] = [target];
  for (let d = 1; d < ADAPTIVE_LEVELS.length; d++) {
    if (targetIdx - d >= 0) levelOrder.push(ADAPTIVE_LEVELS[targetIdx - d]);
    if (targetIdx + d < ADAPTIVE_LEVELS.length) levelOrder.push(ADAPTIVE_LEVELS[targetIdx + d]);
  }
  for (const level of levelOrder) {
    const atLevel = remaining.filter((q) => effectiveLevel(q, practice) === level);
    if (atLevel.length === 0) continue;
    const picked = pickFresh(atLevel, 1, seen, practice).picked;
    if (picked.length > 0) return picked[0];
  }
  return null;
}

export interface AdaptiveStep {
  questionId: number;
  level: AdaptiveLevel;
  correct: boolean;
}

export interface AdaptivePathSummary {
  start: AdaptiveLevel;
  steps: AdaptiveStep[];
  /** Highest level reached in the drill. */
  highest: AdaptiveLevel;
  /** Level of the last question — where the learner ended up. */
  settled: AdaptiveLevel;
  ups: number;
  downs: number;
  /** e.g. "Medium ✓ → Medium ✓ → Hard ✗ → Medium ✓ → Medium ✓" */
  pathLine: string;
  /** Plain-language meaning of the path. */
  meaning: string;
}

const SETTLED_SENTENCE: Record<AdaptiveLevel, string> = {
  hard: "you're answering edge cases right, so the next drill starts at Hard too.",
  medium: "application questions are your level right now — two right in a row pushes you to Hard.",
  easy: "foundations first — get two right in a row and the drill steps you up.",
};

/**
 * Summarise a finished adaptive drill: the path taken, the highest
 * level reached, where the learner settled, and what it means in
 * plain words. The path line is the record; the meaning is the
 * takeaway — never a pass prediction.
 */
export function summarizeAdaptivePath(start: AdaptiveLevel, steps: AdaptiveStep[]): AdaptivePathSummary {
  let highest: AdaptiveLevel = start;
  let ups = 0;
  let downs = 0;
  for (let i = 1; i < steps.length; i++) {
    const prev = levelIndex(steps[i - 1].level);
    const cur = levelIndex(steps[i].level);
    if (cur > prev) ups += 1;
    if (cur < prev) downs += 1;
    if (cur > levelIndex(highest)) highest = steps[i].level;
  }
  const settled = steps.length > 0 ? steps[steps.length - 1].level : start;
  const pathLine = steps
    .map((s) => `${ADAPTIVE_LEVEL_LABELS[s.level]} ${s.correct ? "✓" : "✗"}`)
    .join(" → ");
  const moves: string[] = [];
  if (ups > 0) moves.push(`rose ${ups} time${ups === 1 ? "" : "s"}`);
  if (downs > 0) moves.push(`dropped ${downs} time${downs === 1 ? "" : "s"}`);
  const meaning =
    `Started ${ADAPTIVE_LEVEL_LABELS[start]}` +
    (moves.length > 0 ? `, ${moves.join(" and ")}` : ", and stayed there") +
    `. You settled at ${ADAPTIVE_LEVEL_LABELS[settled]} — ${SETTLED_SENTENCE[settled]}`;
  return { start, steps, highest, settled, ups, downs, pathLine, meaning };
}
