// Exam-condition simulations — Priority 6 (Dec 2, 2026).
//
// The timed mock tests pace; the full mock rehearses the format. The
// simulation sits the exam the way it is actually sat: session timing
// at the real per-question pace, no hints, no answers until the clock
// stops, no pausing, a break between sessions where the exam has one,
// and a result that reads like an exam result — score, time used per
// session, pace, weakest topics from this simulation, what to do next.
//
// Pure functions only: no React, no storage, no Date. The page owns
// the clock and the question draw; this file owns the timing math,
// the pace verdicts, the per-topic weakness from one simulation, and
// the report. Nothing new is stored — a finished simulation lands as
// a MockResult with `simulation: true`, so readiness, the dashboard
// and the ladder count it exactly like a full mock.
//
// Exam facts used (all already in the app — lib/data.ts FACTS and the
// per-exam fullMockDetail strings in lib/exams.ts):
// - CFA: 180 MCQs, 2 sessions x 135 min, 90 questions per session —
//   90 seconds a question. Optional 30-minute break between sessions;
//   session 2 starts when the break expires and you cannot go back to
//   session 1. (Verified Dec 2, 2026 against CFA Institute format
//   summaries: two 135-minute sessions, optional 30-minute break.)
// - CISM: the real exam is 150 questions in 4 hours — 96 seconds a
//   question. CISSP: a 100–150-item adaptive (CAT) sitting of up to 3
//   hours — 90 seconds a question is a guide here, not the exam's
//   clock, because the CAT decides how many items you see.
//   Databricks: the real exam is 60 scored MCQs in 120 minutes —
//   120 seconds a question. CPA: each section is a 4-hour sitting of
//   MCQs plus task-based simulations, so the simulation runs the whole
//   section in one 4-hour sitting (no per-question pace to hold).
//
// What the simulation does NOT replicate — stated in the UI, not
// hidden: the real exam's question count where the bank is smaller
// (CFA presents 50 MCQs of 180, CISM its 40-MCQ bank of 150, CISSP
// 80 of 100–150; Databricks presents the real 60, capped from its
// 117-MCQ bank by the Dec 24 2026 pace equalisation, rotating
// unseen-first), the Prometric centre, the ID check, the tutorial
// and the survey. Full mock and simulation run the same per-question
// pace on every track — see mockPlan in lib/mock-timer.ts.

import type { ExamId } from "./exams";
import { REAL_PACE_SECONDS, CPA_SITTING_SECONDS, CFA_BREAK_SECONDS, CFA_SESSION_SIZE } from "./mock-timer";

/** Real per-question pace, in seconds — the clock the simulation
 *  holds. Derived from the one pace source (lib/mock-timer.ts) so
 *  Timed, Full and Simulation cannot drift: CFA 90 (135 min / 90),
 *  CISM 96 (4h / 150), CISSP 90 guide (up to 3h for 100–150 CAT
 *  items), Databricks 120 (120 min / 60 scored MCQs). */
export const SIMULATION_PACE_SECONDS: Record<Exclude<ExamId, "cpa">, number> = {
  cfa: REAL_PACE_SECONDS.cfa,
  cism: REAL_PACE_SECONDS.cism,
  cissp: REAL_PACE_SECONDS.cissp,
  databricks: REAL_PACE_SECONDS.databricks,
};

/** CPA sections are a fixed 4-hour sitting (MCQs + task-based simulations). */
export const SIMULATION_CPA_SESSION_SECONDS = CPA_SITTING_SECONDS;
/** CFA: the optional break between sessions, in seconds. */
export const SIMULATION_BREAK_SECONDS = CFA_BREAK_SECONDS;
/** CFA: questions per session in the simulation (50 MCQs over 2 sessions). */
export const SIMULATION_CFA_SESSION_SIZE = CFA_SESSION_SIZE;

/** How many sessions the simulation runs — CFA has two, the rest one sitting. */
export function simulationSessionCount(exam: ExamId): number {
  return exam === "cfa" ? 2 : 1;
}

/** The break between sessions, in seconds — CFA only, null elsewhere. */
export function simulationBreakSeconds(exam: ExamId): number | null {
  return exam === "cfa" ? SIMULATION_BREAK_SECONDS : null;
}

/**
 * Seconds on the clock for one simulation session. CFA: questions x
 * 90s. CISM / CISSP / Databricks: questions x the real per-question
 * pace. CPA: the fixed 4-hour section sitting, whatever the count.
 */
export function simulationSessionSeconds(exam: ExamId, questionCount: number): number {
  if (exam === "cpa") return SIMULATION_CPA_SESSION_SECONDS;
  return questionCount * SIMULATION_PACE_SECONDS[exam];
}

/** Average seconds per answered question, or null when nothing was answered. */
export function paceSecondsPerQuestion(timeUsedSeconds: number, answered: number): number | null {
  if (answered <= 0) return null;
  return Math.round(timeUsedSeconds / answered);
}

export type PaceVerdict = "ahead" | "on-pace" | "tight" | "behind";

export interface PaceAssessment {
  verdict: PaceVerdict;
  note: string;
}

/**
 * Pace against the session's own budget. At or under the allowed pace
 * is ahead; up to 35% over is tight (you would run short on a full
 * session); beyond that is behind. The note says the consequence in
 * plain words — a pace number alone does not tell you what it costs.
 */
export function paceVerdict(secondsPerQuestion: number | null, allowedSecondsPerQuestion: number): PaceAssessment {
  if (secondsPerQuestion === null) {
    return { verdict: "behind", note: "No questions answered in this session — pace cannot be measured." };
  }
  if (secondsPerQuestion <= allowedSecondsPerQuestion) {
    return {
      verdict: "ahead",
      note: `${secondsPerQuestion}s a question — at or ahead of the real ${allowedSecondsPerQuestion}-second pace.`,
    };
  }
  if (secondsPerQuestion <= Math.round(allowedSecondsPerQuestion * 1.35)) {
    return {
      verdict: "tight",
      note: `${secondsPerQuestion}s a question — over the ${allowedSecondsPerQuestion}-second pace. At this pace you would run short on a full session.`,
    };
  }
  return {
    verdict: "behind",
    note: `${secondsPerQuestion}s a question — well over the ${allowedSecondsPerQuestion}-second pace. Slow questions are eating the session.`,
  };
}

export interface SimulationTopicOutcome {
  topicId: string;
  topicName: string;
  /** Right, in this simulation. A blank counts as not right — on exam day a blank is a miss. */
  correct: boolean;
}

export interface SimulationWeakTopic {
  topicId: string;
  topicName: string;
  correct: number;
  total: number;
  pct: number;
}

/**
 * Per-topic accuracy from this simulation alone — worst first, then
 * most-answered. Topics with nothing presented do not appear.
 */
export function simulationWeakTopics(outcomes: SimulationTopicOutcome[]): SimulationWeakTopic[] {
  const byId = new Map<string, { name: string; correct: number; total: number }>();
  for (const o of outcomes) {
    const cur = byId.get(o.topicId) ?? { name: o.topicName, correct: 0, total: 0 };
    cur.total += 1;
    if (o.correct) cur.correct += 1;
    byId.set(o.topicId, cur);
  }
  return [...byId.entries()]
    .map(([topicId, v]) => ({
      topicId,
      topicName: v.name,
      correct: v.correct,
      total: v.total,
      pct: Math.round((v.correct / v.total) * 100),
    }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total);
}

export interface SimulationSessionInput {
  index: number;
  questions: number;
  answered: number;
  timeUsedSeconds: number;
  allowedSecondsPerQuestion: number;
}

export interface SimulationSessionReport extends SimulationSessionInput {
  paceSecondsPerQuestion: number | null;
  pace: PaceAssessment;
}

export interface SimulationReportInput {
  score: number;
  total: number;
  pct: number;
  benchmark: number;
  benchmarkName: string;
  sessions: SimulationSessionInput[];
  weakTopics: SimulationWeakTopic[];
  /** Questions left blank across the whole simulation. */
  unanswered: number;
}

export interface SimulationReport {
  score: number;
  total: number;
  pct: number;
  benchmark: number;
  benchmarkName: string;
  passed: boolean;
  verdictLine: string;
  sessions: SimulationSessionReport[];
  /** Weakest topics first — the whole list, the UI shows the top three. */
  weakest: SimulationWeakTopic[];
  nextSteps: string[];
}

/**
 * The exam-style result: score against the benchmark, time used and
 * pace per session, the weakest topics from this simulation, and what
 * to do next — in plain words, with the blank-question rule stated
 * (no penalty for a wrong answer on exam day, so never leave one
 * blank). The report is a summary of the simulation, not a pass
 * prediction: the app's benchmark is a prep-provider yardstick, and
 * the real exam's minimum passing score is not a percentage.
 */
export function buildSimulationReport(input: SimulationReportInput): SimulationReport {
  const passed = input.pct >= input.benchmark;
  const sessions: SimulationSessionReport[] = input.sessions.map((s) => {
    const spq = paceSecondsPerQuestion(s.timeUsedSeconds, s.answered);
    return { ...s, paceSecondsPerQuestion: spq, pace: paceVerdict(spq, s.allowedSecondsPerQuestion) };
  });
  const nextSteps: string[] = [];
  if (input.unanswered > 0) {
    nextSteps.push(
      `${input.unanswered} question${input.unanswered === 1 ? " was" : "s were"} left blank — on exam day, never leave one blank: there is no penalty for a wrong answer.`
    );
  }
  for (const t of input.weakTopics.filter((t) => t.pct < input.benchmark).slice(0, 3)) {
    nextSteps.push(`Drill ${t.topicName} — ${t.pct}% in this simulation (${t.correct} of ${t.total} right).`);
  }
  for (const s of sessions) {
    if (s.pace.verdict === "tight" || s.pace.verdict === "behind") {
      nextSteps.push(
        `Session ${s.index} ran at ${s.paceSecondsPerQuestion}s a question — practise the ${s.allowedSecondsPerQuestion}-second pace with timed mocks before the next simulation.`
      );
    }
  }
  nextSteps.push(
    passed
      ? `At or above the ${input.benchmarkName} — this simulation says exam-day ready. Sit another one closer to exam day to check the pace holds.`
      : `Below the ${input.benchmarkName} — review every wrong answer below, then drill the weakest topics before the next simulation.`
  );
  return {
    score: input.score,
    total: input.total,
    pct: input.pct,
    benchmark: input.benchmark,
    benchmarkName: input.benchmarkName,
    passed,
    verdictLine: passed
      ? `Simulation: ${input.score}/${input.total} (${input.pct}%) — at or above the ${input.benchmarkName}. Exam-day ready.`
      : `Simulation: ${input.score}/${input.total} (${input.pct}%) — below the ${input.benchmarkName}. Review every wrong answer — that is where the score improves.`,
    sessions,
    weakest: input.weakTopics,
    nextSteps,
  };
}
