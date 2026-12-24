// Mock progress — ONE shared derivation for every progress indicator
// (QUALITY-BAR standing rule 6: dashboard, ladder, best-mock tile,
// readiness breakdown and Genie must all agree).
//
// The bug this fixes: a mock taken and scored 0% was counted as taken by
// the dashboard ("1 mock taken") but read as "Not attempted" by the
// ladder, because the ladder keyed attempted-ness off `best > 0` instead
// of off the attempt record. A best score of 0 and no attempt at all
// both collapse to 0, so the two indicators disagreed on the same
// `mockResults` record — on the Databricks track, and on every other
// track, since the code is shared.
//
// Rule from here on: attempted-ness ALWAYS comes from the attempt count
// (`mockCount`), never from the best score. Best scores are only ever
// used to display a score and to compute readiness/pass thresholds.

export type MockKind = "timed" | "mixed" | "full" | "external";

export interface MockAttempt {
  kind: MockKind;
  pct: number;
  /** Timed-mock attempt that was paused (Option D, Dec 23 2026).
   *  Counted as taken, but excluded from best/ladder-pass/readiness/
   *  Genie figures — only an unpaused pass unlocks Rung 4. Old
   *  results without the flag are grandfathered as unpaused. */
  paused?: boolean;
}

/** Eligible for best/pass/readiness: everything except a paused
 *  Timed mock. */
export function isEligible(m: MockAttempt): boolean {
  return !(m.kind === "timed" && m.paused);
}

/** How many results of this kind exist in the shared attempt record. */
export function mockCount(results: MockAttempt[], kind: MockKind): number {
  return results.filter((m) => m.kind === kind).length;
}

/**
 * Dashboard tally ("mock exams taken"). A mixed set is a practice set,
 * not a mock exam: it never counts toward the tally or the readiness
 * Mock component. Only timed mocks, the full simulation and external
 * mocks do.
 */
export function mockExamsTaken(results: MockAttempt[]): number {
  return results.filter(
    (m) => m.kind === "timed" || m.kind === "full" || m.kind === "external"
  ).length;
}

/** Best eligible score of this kind, or 0 when none eligible. */
export function bestMock(results: MockAttempt[], kind: MockKind): number {
  const list = results.filter((m) => m.kind === kind && isEligible(m));
  return list.length ? Math.max(...list.map((m) => m.pct)) : 0;
}

/** Best score across timed, full and external mocks (mixed excluded). */
export function bestAnyMock(results: MockAttempt[]): number {
  return Math.max(
    bestMock(results, "timed"),
    bestMock(results, "full"),
    bestMock(results, "external")
  );
}

/**
 * Ladder rung status for rungs 2–4 (mixed set, timed mock, full
 * simulation). An attempted rung shows its best score even when that
 * score is 0% — "Best 0%" means taken and scored zero, which is not
 * the same as never attempted.
 */
export function ladderStatus(results: MockAttempt[], kind: MockKind): string {
  if (mockCount(results, kind) === 0) return "Not attempted";
  // Paused-only Timed rung: taken, never "Not attempted", but no
  // eligible best yet.
  if (kind === "timed" && !results.some((m) => m.kind === "timed" && isEligible(m))) {
    return "Paused attempt — unpaused best pending";
  }
  return `Best ${bestMock(results, kind)}%`;
}

/** Rung 5 (external mock) status. */
export function externalLadderStatus(results: MockAttempt[]): string {
  return mockCount(results, "external") > 0
    ? `Best external mock: ${bestMock(results, "external")}%.`
    : "No external mock logged yet.";
}

/**
 * Dashboard "best mock" tile. "—" only when no mock exam was taken at
 * all; a taken mock whose best is 0% shows "0%".
 */
export function bestMockTile(results: MockAttempt[]): string {
  if (mockExamsTaken(results) === 0) return "—";
  const eligible = results.filter(
    (m) => (m.kind === "timed" || m.kind === "full" || m.kind === "external") && isEligible(m)
  );
  if (eligible.length === 0) return "Paused only";
  return `${bestAnyMock(results)}%`;
}
