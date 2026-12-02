// Mistake notebook — Priority 4 (Dec 2, 2026).
//
// A dedicated notebook of mistakes, separate from the general question
// bank, built on the existing wrong-answer review. Every question
// answered wrong lands here with what the user got wrong, the correct
// answer / model answer, and why (the concept it tests) — grouped so
// patterns are visible: by topic, by question type, by difficulty, by
// how many times it was missed.
//
// It reuses the records P1–P3 already keep — bank verdicts (practice),
// the picked option (practiceSelected, bank answers only), the review
// schedule (reviews), the rotation history (seen: last attempt + wrong)
// — plus one small new record, missCounts, which counts every wrong
// answer in drills, mocks, the daily quiz and the bank. A question
// already wrong before the notebook arrived counts once (the fallback
// in missCountOf), and re-scoring the same written bank answer does
// not count twice — the counter moves on a verdict change to wrong, or
// on a fresh set submission, never on a toggle.
//
// Pure functions only: no React, no storage, no Date except the `now`
// the caller passes in, so the notebook is exactly testable.

import type { WeaknessDifficulty } from "./weakness";

export type NotebookGroupBy = "topic" | "type" | "difficulty" | "misses";

export interface NotebookQuestion {
  id: number;
  topic: string;
  topicName: string;
  question: string;
  options: string[];
  answer: number; // index of correct option; -1 for free-text items
  explanation: string;
  type?: "mcq" | "free";
  modelAnswer?: string;
  keyPoints?: string[];
  difficulty?: "easy" | "medium" | "hard";
}

export interface NotebookEntry {
  id: number;
  topic: string;
  topicName: string;
  type: "mcq" | "free";
  difficulty: WeaknessDifficulty;
  question: string;
  explanation: string;
  /** Free-text only: the model answer to check against. */
  modelAnswer: string | null;
  /** Free-text only: the checkable key points. */
  keyPoints: string[];
  /** MCQ only: the text of the correct option. */
  correctOption: string | null;
  /** MCQ only, bank answers only: the text of the option the user
   *  picked. Null when the miss happened in a drill, mock or quiz,
   *  where the picked option is not persisted — the entry then says
   *  so plainly instead of guessing. */
  pickedOption: string | null;
  /** How many times this question was missed. */
  missCount: number;
  /** True when the most recent attempt was a failed spaced re-test. */
  failedRetest: boolean;
  /** Review stage (0 = 1 day, 1 = 3 days, 2 = 7 days), or null when the miss was never scheduled. */
  stage: 0 | 1 | 2 | null;
  /** Epoch ms the next re-test is due, or null when never scheduled. */
  dueAt: number | null;
  /** True when a scheduled re-test is due now. */
  due: boolean;
  /** Epoch ms of the last missed attempt, or null when the miss came
   *  from the bank list, which carries no attempt date. */
  lastMissedAt: number | null;
}

/** Misses recorded since the notebook arrived, keyed by question id. */
export type MissCounts = Record<string, number>;

/**
 * How many times a question was missed. Recorded counts win; a
 * question already wrong in the bank record before the notebook
 * arrived counts once, so nothing that was missed is ever shown as
 * never missed.
 */
export function missCountOf(
  missCounts: MissCounts,
  practice: Record<string, boolean>,
  id: number
): number {
  const recorded = missCounts[String(id)];
  if (recorded !== undefined) return recorded;
  return practice[String(id)] === false ? 1 : 0;
}

/**
 * Add one batch of set outcomes to the miss counts. Every wrong answer
 * in a finished set (drill, mixed, timed mock, full mock, daily quiz)
 * is a genuine separate attempt, so each one counts. Returns a new
 * map; the input is not mutated.
 */
export function bumpMissCounts(
  prev: MissCounts,
  entries: { id: number; attempted: boolean; wrong: boolean }[]
): MissCounts {
  let next: MissCounts | null = null;
  for (const e of entries) {
    if (!e.attempted || !e.wrong) continue;
    if (next === null) next = { ...prev };
    const key = String(e.id);
    next[key] = (next[key] ?? 0) + 1;
  }
  return next ?? prev;
}

/**
 * One wrong bank answer. A bank MCQ can only be answered once (the
 * card locks after reveal), so a wrong verdict is one miss. A bank
 * free-text answer can be re-scored, so it only counts when the
 * verdict changes to wrong — re-scoring the same written answer does
 * not count twice.
 */
export function bumpMissCountForBankAnswer(
  prev: MissCounts,
  practiceBefore: Record<string, boolean>,
  id: number,
  wrong: boolean
): MissCounts {
  if (!wrong) return prev;
  if (practiceBefore[String(id)] === false) return prev;
  return { ...prev, [String(id)]: (prev[String(id)] ?? 0) + 1 };
}

/**
 * Every question answered wrong in this exam, most persistent miss
 * first: a failed re-test outranks a first miss, a re-test due now
 * outranks one scheduled for later, then the most-missed first, then
 * the soonest scheduled, then id order.
 */
export function buildNotebook(
  questions: NotebookQuestion[],
  practice: Record<string, boolean>,
  practiceSelected: Record<string, number>,
  reviews: Record<string, { stage: 0 | 1 | 2; dueAt: number; failedRetest: boolean }>,
  missCounts: MissCounts,
  seen: Record<string, { last: number; wrong: boolean }>,
  now: number = Date.now()
): NotebookEntry[] {
  const out: NotebookEntry[] = [];
  for (const q of questions) {
    if (practice[String(q.id)] !== false) continue;
    const r = reviews[String(q.id)];
    const s = seen[String(q.id)];
    const isFree = (q.type ?? "mcq") === "free" || q.answer === -1;
    const pickedIdx = practiceSelected[String(q.id)];
    out.push({
      id: q.id,
      topic: q.topic,
      topicName: q.topicName,
      type: isFree ? "free" : "mcq",
      difficulty: q.difficulty ?? "untagged",
      question: q.question,
      explanation: q.explanation,
      modelAnswer: isFree ? q.modelAnswer ?? null : null,
      keyPoints: isFree ? q.keyPoints ?? [] : [],
      correctOption: isFree ? null : q.options[q.answer] ?? null,
      pickedOption:
        !isFree && pickedIdx !== undefined && q.options[pickedIdx] !== undefined
          ? q.options[pickedIdx]
          : null,
      missCount: missCountOf(missCounts, practice, q.id),
      failedRetest: r?.failedRetest ?? false,
      stage: r ? r.stage : null,
      dueAt: r ? r.dueAt : null,
      due: r ? r.dueAt <= now : false,
      lastMissedAt: s?.wrong ? s.last : null,
    });
  }
  out.sort((a, b) => {
    if (a.failedRetest !== b.failedRetest) return a.failedRetest ? -1 : 1;
    if (a.due !== b.due) return a.due ? -1 : 1;
    if (a.missCount !== b.missCount) return b.missCount - a.missCount;
    const da = a.dueAt ?? Infinity;
    const db = b.dueAt ?? Infinity;
    if (da !== db) return da - db;
    return a.id - b.id;
  });
  return out;
}

export interface NotebookSummary {
  total: number;
  /** Missed again after a spaced re-test. */
  missedAgain: number;
  /** Re-tests due now. */
  dueNow: number;
  /** Missed more than once. */
  multiMiss: number;
  /** Topic counts, most-missed topic first. */
  byTopic: { topic: string; topicName: string; count: number }[];
  byType: { mcq: number; free: number };
  byDifficulty: Record<WeaknessDifficulty, number>;
}

/** The pattern line: where the mistakes cluster, in one object. */
export function notebookSummary(entries: NotebookEntry[]): NotebookSummary {
  const byTopicMap = new Map<string, { topicName: string; count: number }>();
  const byDifficulty: Record<WeaknessDifficulty, number> = {
    easy: 0,
    medium: 0,
    hard: 0,
    untagged: 0,
  };
  let missedAgain = 0;
  let dueNow = 0;
  let multiMiss = 0;
  const byType = { mcq: 0, free: 0 };
  for (const e of entries) {
    const t = byTopicMap.get(e.topic) ?? { topicName: e.topicName, count: 0 };
    t.count += 1;
    byTopicMap.set(e.topic, t);
    byDifficulty[e.difficulty] += 1;
    byType[e.type] += 1;
    if (e.failedRetest) missedAgain += 1;
    if (e.due) dueNow += 1;
    if (e.missCount >= 2) multiMiss += 1;
  }
  const byTopic = [...byTopicMap.entries()]
    .map(([topic, v]) => ({ topic, topicName: v.topicName, count: v.count }))
    .sort((a, b) => b.count - a.count || a.topicName.localeCompare(b.topicName));
  return { total: entries.length, missedAgain, dueNow, multiMiss, byTopic, byType, byDifficulty };
}

export interface NotebookGroup {
  key: string;
  label: string;
  entries: NotebookEntry[];
}

const DIFFICULTY_ORDER: WeaknessDifficulty[] = ["easy", "medium", "hard", "untagged"];
export const DIFFICULTY_LABELS: Record<WeaknessDifficulty, string> = {
  easy: "Easy (foundations)",
  medium: "Medium (application)",
  hard: "Hard (edge cases and traps)",
  untagged: "Untagged",
};

/**
 * Group the notebook so patterns are visible. Topic / type groups are
 * ordered most-mistakes first; difficulty groups keep their natural
 * order; times-missed groups put the most persistent misses first.
 */
export function groupNotebook(
  entries: NotebookEntry[],
  groupBy: NotebookGroupBy
): NotebookGroup[] {
  if (groupBy === "difficulty") {
    return DIFFICULTY_ORDER.filter((lv) => entries.some((e) => e.difficulty === lv)).map((lv) => ({
      key: lv,
      label: DIFFICULTY_LABELS[lv],
      entries: entries.filter((e) => e.difficulty === lv),
    }));
  }
  if (groupBy === "misses") {
    const buckets: { key: string; label: string; test: (n: number) => boolean }[] = [
      { key: "3plus", label: "Missed 3+ times", test: (n) => n >= 3 },
      { key: "2", label: "Missed twice", test: (n) => n === 2 },
      { key: "1", label: "Missed once", test: (n) => n === 1 },
    ];
    return buckets
      .filter((b) => entries.some((e) => b.test(e.missCount)))
      .map((b) => ({ key: b.key, label: b.label, entries: entries.filter((e) => b.test(e.missCount)) }));
  }
  if (groupBy === "type") {
    return (
      [
        { key: "mcq", label: "Multiple choice" },
        { key: "free", label: "Free-text" },
      ] as const
    )
      .filter((g) => entries.some((e) => e.type === g.key))
      .map((g) => ({ key: g.key, label: g.label, entries: entries.filter((e) => e.type === g.key) }))
      .sort((a, b) => b.entries.length - a.entries.length);
  }
  // topic
  const map = new Map<string, NotebookEntry[]>();
  for (const e of entries) {
    const arr = map.get(e.topic) ?? [];
    arr.push(e);
    map.set(e.topic, arr);
  }
  return [...map.entries()]
    .map(([topic, list]) => ({
      key: topic,
      label: list[0].topicName,
      entries: list,
    }))
    .sort((a, b) => b.entries.length - a.entries.length);
}
