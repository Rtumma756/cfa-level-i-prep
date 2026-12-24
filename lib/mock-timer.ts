// Mock timer core — Option D tiered (Dec 23, 2026 packet).
// Pure functions only: deadline arithmetic, warning thresholds, pause
// accumulation, cascade deadlines and passive inter-answer gaps.
// The page owns rendering/storage; this file owns the math so the
// regression suite can pin it without a browser.
import type { ExamId } from "./exams";

/** Real per-question pace, seconds — the ONE pace source for the
 *  Timed mock (Rung 3), the Full mock (Rung 4) and the Exam
 *  simulation (pace equalisation, Dec 24 2026 packet Option D).
 *  CFA 90, CPA 90 (Timed practice only — a CPA section sitting is a
 *  fixed 4 hours, see mockPlan), CISM 96, CISSP 90 (guide pace
 *  inside its CAT range), Databricks 120. Card, ladder, toast,
 *  progress bar and Genie copy all derive from this record, so the
 *  modes cannot drift apart again. */
export const REAL_PACE_SECONDS: Record<ExamId, number> = {
  cfa: 90,
  cpa: 90,
  cism: 96,
  cissp: 90,
  databricks: 120,
};

/** Alias kept for the Dec 23 imports/tests — same record, not a copy. */
export const TIMED_PACE_SECONDS: Record<ExamId, number> = REAL_PACE_SECONDS;

export function timedMockSeconds(exam: ExamId, questionCount = 20): number {
  return questionCount * REAL_PACE_SECONDS[exam];
}

/** CPA section sitting: a fixed 4 hours (MCQs + TBS), no per-question
 *  pace to hold. Full mock and Exam simulation run the same sitting. */
export const CPA_SITTING_SECONDS = 14400;
/** CFA break between the two sessions, seconds. */
export const CFA_BREAK_SECONDS = 1800;
/** CFA questions presented per session (50 over two sessions). */
export const CFA_SESSION_SIZE = 25;

/**
 * Presented-count cap at the real exam's question count, for tracks
 * whose bank exceeds it (Dec 24 packet §3 Option D). Databricks is
 * the only one today: bank 162 > real 60, so both strict modes
 * present 60 and rotate unseen-first through the bank across
 * attempts. A future track whose bank outgrows its real exam needs
 * an entry here — the pace-equality regression check fails loudly
 * if a sitting ever exceeds the real exam's shape again.
 */
export const EXAM_QUESTION_CAP: Partial<Record<ExamId, number>> = {
  databricks: 60,
};

export type StrictMockMode = "full" | "simulation";

export interface BankCounts {
  mcq: number;
  free: number;
}

export interface MockPlan {
  exam: ExamId;
  mode: StrictMockMode;
  /** Questions presented. CPA excludes the TBS task's parts. */
  presented: number;
  /** Presented mix; null where the draw has no fixed mix (CFA Full). */
  presentedMcq: number | null;
  presentedFree: number | null;
  sessions: number;
  questionsPerSession: number;
  breakSeconds: number | null;
  sessionSeconds: number;
  /** Clock across all sessions, break excluded. */
  totalSeconds: number;
  /** Seconds per presented question; null for CPA's fixed sitting. */
  paceSeconds: number | null;
  /** True when the presented count is capped below the bank (rotation). */
  capped: boolean;
}

/**
 * The strict-mode plan — presented count/mix, sessions and clock for
 * the Full mock and the Exam simulation, derived from the one pace
 * source and the bank counts so bank growth re-derives duration
 * instead of silently breaking pace (the hand-set fullMockSeconds
 * constants are how CISM/Databricks drifted). `bank` is the whole
 * bank, except CPA where it is the selected section's counts.
 *
 * Composition distinction kept (packet Option D): Full = coverage
 * incl. written knowledge checks; Simulation = MCQ-only predictor
 * (CPA identical in both — same section + TBS, Simulation adds the
 * exam-style report). Pace is identical in both modes, every track.
 */
export function mockPlan(exam: ExamId, mode: StrictMockMode, bank: BankCounts): MockPlan {
  const pace = REAL_PACE_SECONDS[exam];
  if (exam === "cfa") {
    const presented = CFA_SESSION_SIZE * 2;
    return {
      exam, mode, presented,
      presentedMcq: mode === "simulation" ? presented : null,
      presentedFree: mode === "simulation" ? 0 : null,
      sessions: 2, questionsPerSession: CFA_SESSION_SIZE,
      breakSeconds: CFA_BREAK_SECONDS,
      sessionSeconds: CFA_SESSION_SIZE * pace,
      totalSeconds: presented * pace,
      paceSeconds: pace, capped: false,
    };
  }
  if (exam === "cpa") {
    const presented = bank.mcq + bank.free;
    return {
      exam, mode, presented,
      presentedMcq: bank.mcq, presentedFree: bank.free,
      sessions: 1, questionsPerSession: presented,
      breakSeconds: null,
      sessionSeconds: CPA_SITTING_SECONDS,
      totalSeconds: CPA_SITTING_SECONDS,
      paceSeconds: null, capped: false,
    };
  }
  const cap = EXAM_QUESTION_CAP[exam];
  if (mode === "simulation") {
    const presented = cap !== undefined ? Math.min(cap, bank.mcq) : bank.mcq;
    return {
      exam, mode, presented,
      presentedMcq: presented, presentedFree: 0,
      sessions: 1, questionsPerSession: presented,
      breakSeconds: null,
      sessionSeconds: presented * pace,
      totalSeconds: presented * pace,
      paceSeconds: pace, capped: presented < bank.mcq,
    };
  }
  const bankTotal = bank.mcq + bank.free;
  const presented = cap !== undefined ? Math.min(cap, bankTotal) : bankTotal;
  // Capped draw keeps the bank's MCQ/written ratio (Databricks
  // 117:45 → 43 + 17 of 60); uncapped presents the whole bank.
  let presentedMcq = bank.mcq;
  let presentedFree = bank.free;
  if (presented < bankTotal) {
    presentedMcq = Math.min(bank.mcq, Math.round((presented * bank.mcq) / bankTotal));
    presentedFree = Math.min(bank.free, presented - presentedMcq);
    presentedMcq = presented - presentedFree;
  }
  return {
    exam, mode, presented,
    presentedMcq, presentedFree,
    sessions: 1, questionsPerSession: presented,
    breakSeconds: null,
    sessionSeconds: presented * pace,
    totalSeconds: presented * pace,
    paceSeconds: pace, capped: presented < bankTotal,
  };
}

/** Clock label: "37:30", "1:36:00", "4:00:00". */
export function durationLabel(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export interface FullMockCopy {
  /** Ladder Rung 4 detail line. */
  detail: string;
  /** Rung 4 card heading suffix. */
  journeyName: string;
  /** Rung 4 card note — every count/duration derived from the plan. */
  note: string;
}

/**
 * Full-mock copy derived from the same plan the clock runs (packet
 * §4.3): no hand-typed durations or counts to rot. `bankTotal` is
 * the whole bank (CPA: the section's question count).
 */
export function fullMockCopy(exam: ExamId, plan: MockPlan, bankTotal: number): FullMockCopy {
  const clock = durationLabel(plan.sessionSeconds);
  const pace = plan.paceSeconds;
  switch (exam) {
    case "cfa":
      return {
        detail: `${plan.sessions} sessions × ${plan.questionsPerSession} questions · ${clock} a session`,
        journeyName: `Full mock — ${plan.presented}-question rehearsal (${plan.sessions} sessions × ${plan.questionsPerSession})`,
        note: `Two sessions of ${plan.questionsPerSession} questions at the real ${pace}-second pace (${clock} a session, real 30-minute break) — a ${plan.presented}-question rehearsal of the 180-question exam format, using this app's question bank. It includes written knowledge checks the real MCQ-only exam does not have; the Exam simulation below is MCQ-only at the same pace, so that score is the exam-day predictor. A full 180-question mock needs a training provider's question bank; this rehearses the format, the stamina, and the break.`,
      };
    case "cpa":
      return {
        detail: `${durationLabel(plan.totalSeconds)} · MCQ + TBS`,
        journeyName: "Full mock — 4-hour section sitting",
        note: `A full 4-hour section sitting: ${plan.presented} questions (${plan.presentedMcq} MCQ + ${plan.presentedFree} written) plus the task-based simulation task, as on exam day. Pick the section, then sit it in one go. The Exam simulation below is the same sitting — same questions, same clock; it adds the exam-style report.`,
      };
    case "cism":
      return {
        detail: `All ${plan.presented} bank questions · ${clock}, timed — the real exam is 150 questions in 4 hours`,
        journeyName: `Full mock — ${plan.presented}-question bank rehearsal`,
        note: `A full-bank timed mock: all ${plan.presented} questions from this app's bank (${plan.presentedMcq} MCQ + ${plan.presentedFree} written knowledge checks) in one ${clock} sitting — the same ${pace}-seconds-a-question pace as the real exam's 150 questions in 4 hours. The written checks are short and scored after the clock stops; the pace allowance is an average across the sitting. A literal 150-question mock needs a training provider's question bank.`,
      };
    case "cissp":
      return {
        detail: `All ${plan.presented} bank questions · ${clock}, timed — the real exam is a 100–150-item adaptive (CAT) sitting of up to 3 hours`,
        journeyName: `Full mock — ${plan.presented}-question bank rehearsal`,
        note: `A full-bank timed mock: all ${plan.presented} questions from this app's bank (${plan.presentedMcq} MCQ + ${plan.presentedFree} written knowledge checks) in one ${clock} sitting, at a ${pace}-second guide pace — inside the real CAT exam's range, but the adaptive format is not replicated. The written checks are short and scored after the clock stops; the pace allowance is an average across the sitting. A literal 100–150-item CAT sitting needs a training provider's bank and an adaptive engine.`,
      };
    case "databricks":
      return {
        detail: `${plan.presented} presented (${plan.presentedMcq} MCQ + ${plan.presentedFree} written) · ${clock}, timed — the real exam is 60 scored MCQs in 120 minutes`,
        journeyName: `Full mock — ${plan.presented} presented, rotating through the bank`,
        note: `A timed mock at the real pace: ${plan.presented} questions presented (${plan.presentedMcq} MCQ + ${plan.presentedFree} written knowledge checks) in one ${clock} sitting — ${pace} seconds a question, the same pace and count as the real exam's 60 scored MCQs in 120 minutes. The draw rotates unseen-first through the full ${bankTotal}-question bank across attempts, so repeats cover the bank. The written checks are short and scored after the clock stops; the pace allowance is an average across the sitting.`,
      };
  }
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
