// Progress counters — reconciliation against ground truth (QUALITY-BAR
// standing rule 6: all progress indicators must agree).
//
// What each number counts:
// - `practice` (the bank record) holds one entry per DISTINCT bank
//   question answered; the dashboard's "N bank questions answered" is
//   Object.keys(practice).length. `practiceAnswered` is the stored
//   running tally of that same quantity.
// - `attemptsAnswered` is the running total of ALL attempts: bank
//   answers + daily-quiz answers + drill + mixed set + timed mock +
//   full mock + simulation + TBS answers. Repeats count. The
//   found-progress banner shows this number summed across all five
//   tracks, so its label must say it counts attempts in total,
//   repeats included — it is a different quantity from the
//   dashboard's distinct bank count, and must never read lower.
//
// Invariant the write paths maintain: every distinct bank question
// required at least one attempt, so per track
//   attemptsAnswered >= practiceAnswered == distinct bank questions.
// Every finish handler adds `attempted` (which scoreSet defines as
// exactly the attempted entries) to attemptsAnswered while
// bankOutcomePatch adds at most that many NEW distinct questions to
// the bank record, so the invariant can only grow, never shrink.
//
// A stored state can still violate it: the counters arrived after
// the bank record — attemptsAnswered was seeded from practiceAnswered
// when it was introduced (fix round 2), and practiceAnswered only
// ever counted distinct questions added through the counted paths.
// An install whose bank entries predate the counters therefore
// carries a fixed deficit. The Dec 4 UAT showed exactly that: the
// banner read 152 while the five dashboard bank counts summed to 172
// (Databricks 45 + CFA 41 + CPA 42 + CISM 34 + CISSP 10), and a
// 20-question mock moved both numbers by exactly 20, leaving the
// gap at 20 — no amount of new answering can close a legacy gap,
// because new answers move both counters together.
//
// Repair (load-time only, floors at provable lower bounds, never a
// guess upward): practiceAnswered cannot be below the distinct bank
// count, and attemptsAnswered cannot be below practiceAnswered.
// The repair can only undercount total attempts, never overcount —
// the true historical attempt total is unknowable, the distinct
// count is the hard lower bound.

export interface ExamCounters {
  practice: Record<string, boolean>;
  practiceAnswered: number;
  attemptsAnswered: number;
}

/** Distinct bank questions answered — the dashboard's per-track count. */
export function distinctBankAnswered(practice: Record<string, boolean>): number {
  return Object.keys(practice ?? {}).length;
}

/**
 * Heal a stored track's counters against the bank record. Returns the
 * input unchanged when nothing disagrees, so a healthy state is
 * untouched. Only ever raises a counter to its provable floor.
 */
export function reconcileExamCounters<S extends ExamCounters>(saved: S): S {
  const distinct = distinctBankAnswered(saved.practice);
  const practiceAnswered = Math.max(saved.practiceAnswered ?? 0, distinct);
  const attemptsAnswered = Math.max(saved.attemptsAnswered ?? 0, practiceAnswered);
  if (practiceAnswered === saved.practiceAnswered && attemptsAnswered === saved.attemptsAnswered) {
    return saved;
  }
  return { ...saved, practiceAnswered, attemptsAnswered };
}

/**
 * Banner total: total attempts across all five tracks. By the
 * invariant above this is always >= the sum of the dashboard's
 * distinct bank counts — if it ever reads lower, the stored state
 * predates the counters and reconcileExamCounters has not run.
 */
export function totalAttemptsAnswered(exams: ExamCounters[]): number {
  return exams.reduce((n, e) => n + (e.attemptsAnswered ?? 0), 0);
}
