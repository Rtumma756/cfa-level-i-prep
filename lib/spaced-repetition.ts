// Spaced repetition — Priority 2 (Dec 2, 2026).
//
// Wrong and weak items re-surface on a 1 / 3 / 7-day schedule, built on
// the existing rotation (P1's mastery is the measurement behind it).
// A concept is only "mastered" once it survives re-tests over time:
//
//   miss             -> review due in 1 day  (stage 0)
//   right on re-test -> review due in 3 days (stage 1)
//   right again      -> review due in 7 days (stage 2)
//   right again      -> graduated: no further scheduled review
//   wrong at any stage -> back to stage 0, due in 1 day, and the item
//   is marked failedRetest, so a topic that was Mastered can be shown
//   plainly as needing review.
//
// A correct answer counts wherever it happens — a review drill, a topic
// drill, a mixed set, a mock, the daily quiz or the open bank list. A
// correct answer demonstrates the knowledge, so it advances the schedule
// the same way. All outcomes flow through one funnel (bankOutcomePatch
// plus the two bank-answer handlers), so every mode feeds the schedule
// and no mode can silently skip it.
//
// Stored in the per-exam state (exam-prep-v3) as `reviews`, keyed by
// String(question id) — the same per-track isolation as `practice`.
// Pure functions only: no React, no storage, no Date except the `now`
// the caller passes in, so the schedule is exactly testable.

export const REVIEW_INTERVALS_DAYS = [1, 3, 7] as const;
export const DAY_MS = 86400000;

export interface ReviewItem {
  /** 0 = due in 1 day after a miss, 1 = due in 3 days, 2 = due in 7 days. */
  stage: 0 | 1 | 2;
  /** Epoch ms the next re-test is due. */
  dueAt: number;
  /** True when the most recent attempt at this question was a failed
   *  re-test — i.e. it was already scheduled and got answered wrong.
   *  A first miss leaves this false. */
  failedRetest: boolean;
}

export type ReviewMap = Record<string, ReviewItem>;

export interface ReviewOutcome {
  id: number;
  attempted: boolean;
  wrong: boolean;
}

/**
 * Apply one batch of answers to the review schedule. Unattempted
 * entries are left alone. Returns a new map; the input is not mutated.
 */
export function applyReviewOutcomes(
  prev: ReviewMap,
  entries: ReviewOutcome[],
  now: number = Date.now()
): ReviewMap {
  const next: ReviewMap = { ...prev };
  for (const e of entries) {
    if (!e.attempted) continue;
    const key = String(e.id);
    const cur = next[key];
    if (e.wrong) {
      // A miss always restarts the clock at 1 day. If the question was
      // already scheduled, this was a failed re-test — say so plainly.
      next[key] = { stage: 0, dueAt: now + REVIEW_INTERVALS_DAYS[0] * DAY_MS, failedRetest: cur !== undefined };
    } else if (cur === undefined) {
      // Right, and nothing was scheduled: nothing to advance.
    } else if (cur.stage === 0) {
      next[key] = { stage: 1, dueAt: now + REVIEW_INTERVALS_DAYS[1] * DAY_MS, failedRetest: false };
    } else if (cur.stage === 1) {
      next[key] = { stage: 2, dueAt: now + REVIEW_INTERVALS_DAYS[2] * DAY_MS, failedRetest: false };
    } else {
      // Stage 2 answered right: survived all three re-tests — graduate.
      delete next[key];
    }
  }
  return next;
}

/** Question ids whose re-test is due (dueAt at or before now). */
export function dueReviewIds(reviews: ReviewMap, now: number = Date.now()): string[] {
  return Object.keys(reviews).filter((k) => reviews[k].dueAt <= now);
}

export interface ReviewCounts {
  /** Re-tests due now. */
  due: number;
  /** Scheduled for a future date. */
  scheduled: number;
  /** All items on the schedule. */
  total: number;
  /** Epoch ms of the next future due date, or null when nothing is scheduled. */
  nextDueAt: number | null;
}

export function reviewCounts(reviews: ReviewMap, now: number = Date.now()): ReviewCounts {
  let due = 0;
  let nextDueAt: number | null = null;
  for (const item of Object.values(reviews)) {
    if (item.dueAt <= now) due += 1;
    else if (nextDueAt === null || item.dueAt < nextDueAt) nextDueAt = item.dueAt;
  }
  const total = Object.keys(reviews).length;
  return { due, scheduled: total - due, total, nextDueAt };
}

export interface TopicReviewStatus {
  /** Re-tests due now in this topic. */
  due: number;
  /** Scheduled for a future date in this topic. */
  scheduled: number;
  /** True when any item in this topic failed a re-test. */
  failedRetest: boolean;
}

/** Per-topic review status, for the mastery list's "needs review" flag. */
export function reviewStatusByTopic(
  reviews: ReviewMap,
  topicOf: (qid: string) => string | undefined,
  now: number = Date.now()
): Record<string, TopicReviewStatus> {
  const out: Record<string, TopicReviewStatus> = {};
  for (const [qid, item] of Object.entries(reviews)) {
    const topic = topicOf(qid);
    if (!topic) continue;
    const s = out[topic] ?? { due: 0, scheduled: 0, failedRetest: false };
    if (item.dueAt <= now) s.due += 1;
    else s.scheduled += 1;
    if (item.failedRetest) s.failedRetest = true;
    out[topic] = s;
  }
  return out;
}

/**
 * Order due questions for a review drill: weakest measured topic first
 * (a due question in a weak area matters more than one in a mastered
 * area), then the longest-overdue first. Unmeasured topics sort as
 * mastered — a due re-test in an area with no mastery reading yet is
 * still a re-test, just not the weakest link.
 */
export function orderDueReviews(
  dueIds: string[],
  reviews: ReviewMap,
  topicOf: (qid: string) => string | undefined,
  masteryPctOf: (topicId: string) => number | null
): string[] {
  return [...dueIds].sort((a, b) => {
    const ta = topicOf(a);
    const tb = topicOf(b);
    const pa = ta === undefined ? 100 : masteryPctOf(ta) ?? 100;
    const pb = tb === undefined ? 100 : masteryPctOf(tb) ?? 100;
    if (pa !== pb) return pa - pb;
    return reviews[a].dueAt - reviews[b].dueAt;
  });
}

/** Plain-language distance to a due date: "due today", "due tomorrow", "in N days". */
export function formatDueIn(dueAt: number, now: number = Date.now()): string {
  const days = Math.ceil((dueAt - now) / DAY_MS);
  if (days <= 0) return "due today";
  if (days === 1) return "due tomorrow";
  return `in ${days} days`;
}
