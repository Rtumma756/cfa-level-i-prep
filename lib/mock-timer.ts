// Mock timer core — Option D tiered (Dec 23, 2026 packet).
// Pure functions only: deadline arithmetic, warning thresholds, pause
// accumulation, cascade deadlines and passive inter-answer gaps.
// The page owns rendering/storage; this file owns the math so the
// regression suite can pin it without a browser.
import type { ExamId } from "./exams";

/** Real per-question pace for the Rung 3 Timed mock, seconds.
 *  CFA 90, CPA 90, CISM 96, CISSP 90 (guide pace inside its CAT
 *  range), Databricks 120. One source for card, ladder, toast,
 *  progress bar and Genie copy. */
export const TIMED_PACE_SECONDS: Record<ExamId, number> = {
  cfa: 90,
  cpa: 90,
  cism: 96,
  cissp: 90,
  databricks: 120,
};

export function timedMockSeconds(exam: ExamId, questionCount = 20): number {
  return questionCount * TIMED_PACE_SECONDS[exam];
}

export function deadlineFrom(nowMs: number, durationSeconds: number): number {
  return nowMs + durationSeconds * 1000;
}

/** Whole seconds left against a wall-clock deadline. Ceil so a fresh
 *  30:00 clock reads 30:00, and backgrounding is deducted in full on
 *  return (the deadline, not a tick count, is the truth). */
export function remainingSeconds(deadlineMs: number, nowMs: number): number {
  return Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
}

export function isExpired(deadlineMs: number, nowMs: number): boolean {
  return nowMs >= deadlineMs;
}

/** Warning thresholds by session length (packet §4):
 *  >= 2h: 30/10/5/1 min; 37–64 min sessions: 10/5/1; Timed mock
 *  (<= 40:00): 5/1. */
export function warningThresholds(totalSeconds: number, timedPractice = false): number[] {
  if (timedPractice) return [300, 60];
  if (totalSeconds >= 7200) return [1800, 600, 300, 60];
  if (totalSeconds >= 2250) return [600, 300, 60];
  return [300, 60];
}

/**
 * The threshold to announce now, or null. A background jump across
 * several thresholds announces only the current (smallest crossed)
 * one, once — already-announced thresholds never re-announce.
 */
export function currentWarning(
  totalSeconds: number,
  remaining: number,
  announced: readonly number[],
  timedPractice = false
): number | null {
  if (remaining <= 0) return null;
  const crossed = warningThresholds(totalSeconds, timedPractice).filter((t) => remaining <= t);
  if (crossed.length === 0) return null;
  const current = Math.min(...crossed);
  return announced.includes(current) ? null : current;
}

export function warningLabel(thresholdSeconds: number): string {
  if (thresholdSeconds >= 1800) return "30 minutes left";
  if (thresholdSeconds >= 600) return "10 minutes left";
  if (thresholdSeconds >= 300) return "5 minutes left";
  return "Final minute";
}

/** Pause (Timed mock only): freeze remaining; resume re-arms deadline. */
export function pausedRemaining(deadlineMs: number, nowMs: number): number {
  return remainingSeconds(deadlineMs, nowMs);
}
export function resumedDeadline(nowMs: number, remaining: number): number {
  return deadlineFrom(nowMs, remaining);
}

/**
 * Active time used: base already-banked active seconds plus the
 * current running segment, capped at the total session duration so
 * expiry-while-away never reports more than the clock allowed.
 * Pause and break time never enter either term.
 */
export function activeTimeUsed(
  baseActiveSeconds: number,
  segmentStartMs: number | null,
  nowMs: number,
  capSeconds: number
): number {
  const segment = segmentStartMs === null ? 0 : Math.max(0, (nowMs - segmentStartMs) / 1000);
  return Math.min(capSeconds, Math.round(baseActiveSeconds + segment));
}

/** CFA cascade: break and Session 2 deadlines derive from the
 *  Session 1 deadline, so scoring/break time away cannot manufacture
 *  extra break or Session 2 time. */
export function cascadeDeadlines(
  session1DeadlineMs: number,
  breakSeconds: number,
  session2Seconds: number
): { breakDeadlineMs: number; session2DeadlineMs: number } {
  const breakDeadlineMs = session1DeadlineMs + breakSeconds * 1000;
  return { breakDeadlineMs, session2DeadlineMs: breakDeadlineMs + session2Seconds * 1000 };
}

/** Local calendar date (YYYY-MM-DD) of a deadline — an attempt that
 *  expired while away is dated to its expiry day, not return day. */
export function expiryLocalDate(deadlineMs: number): string {
  const d = new Date(deadlineMs);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export interface FirstAnswer {
  /** Active-elapsed seconds at first answer (pause excluded). */
  at: number;
  label: string;
  topic: string;
}

export interface AnswerGap {
  label: string;
  topic: string;
  gapSeconds: number;
}

/**
 * Passive per-question pace: gaps between successive FIRST answers
 * in active-elapsed coordinates. Honestly labelled gaps, never true
 * dwell — on a scroll page we cannot know which question was read.
 */
export function longestGaps(firstAnswers: readonly FirstAnswer[], limit = 3): AnswerGap[] {
  const sorted = [...firstAnswers].sort((a, b) => a.at - b.at);
  const gaps: AnswerGap[] = [];
  let prev = 0;
  for (const fa of sorted) {
    gaps.push({ label: fa.label, topic: fa.topic, gapSeconds: Math.max(0, Math.round(fa.at - prev)) });
    prev = fa.at;
  }
  return gaps.sort((a, b) => b.gapSeconds - a.gapSeconds).slice(0, limit);
}
