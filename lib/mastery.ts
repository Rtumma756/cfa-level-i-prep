// Concept mastery — Priority 1 (Dec 2, 2026).
// Mastery, not completion: per-section/topic accuracy across attempts,
// damped until enough answers exist so a lucky 2/2 can never read as
// "mastered". Follows the readiness formula's damping idea (accuracy
// counts fully only after 10 answers), with a lower gate: a topic needs
// at least 5 answers before mastery is measured at all.
//
// The bank record (state.practice) already holds the latest verdict per
// question across every attempt mode (bank list, drills, mixed sets,
// mocks, daily quiz feed it through bankOutcomePatch), so mastery is
// computed from per-topic {correct, total} over that record. Nothing
// new is stored — mastery is derived, never persisted.

export const MASTERY_MIN_ANSWERS = 5; // below this: "not enough data yet"
export const MASTERY_FULL_RAMP = 10; // accuracy counts fully at 10 answers
export const MASTERY_MASTERED_PCT = 80;

export type MasteryBand = "mastered" | "nearly" | "building" | "weak" | "nodata";

export interface TopicMastery {
  topicId: string;
  correct: number;
  total: number;
  /** Raw accuracy 0..1, or null when no answers yet. */
  accuracy: number | null;
  /** Damped mastery 0..100. 0 when there is nothing to measure. */
  pct: number;
  band: MasteryBand;
  /** Plain-language verdict, e.g. "Mastered" or "Not enough data yet". */
  label: string;
  /** True once the topic has enough answers to measure mastery. */
  measured: boolean;
}

export function masteryBand(pct: number): MasteryBand {
  if (pct >= 80) return "mastered";
  if (pct >= 60) return "nearly";
  if (pct >= 40) return "building";
  return "weak";
}

export const MASTERY_LABELS: Record<MasteryBand, string> = {
  mastered: "Mastered",
  nearly: "Nearly there",
  building: "Building",
  weak: "Weak",
  nodata: "Not enough data yet",
};

export function topicMastery(topicId: string, correct: number, total: number): TopicMastery {
  const measured = total >= MASTERY_MIN_ANSWERS;
  const accuracy = total > 0 ? correct / total : null;
  // Damped like the readiness accuracy: a 5/5 start reads 50%, not 100%.
  // At 10+ answers the ramp is 1 and mastery is the raw accuracy.
  const ramp = Math.min(total / MASTERY_FULL_RAMP, 1);
  const pct = accuracy === null ? 0 : Math.round(accuracy * ramp * 100);
  const band: MasteryBand = !measured ? "nodata" : masteryBand(pct);
  return { topicId, correct, total, accuracy, pct, band, label: MASTERY_LABELS[band], measured };
}

export type NextSessionKind = "drill" | "measure" | "warmup" | "review";

export interface NextSession {
  kind: NextSessionKind;
  /** Topic to drill, when kind is drill or measure. */
  topicId: string | null;
  topicName: string | null;
  topicShort: string | null;
  /** Headline shown on the dashboard card. */
  headline: string;
  /** One plain-English sentence explaining why. */
  reason: string;
  /** Button label for the action. */
  actionLabel: string;
}

/**
 * Direct the next study session. Spaced re-tests come first (Priority
 * 2): when questions are due for review, the next session is a review
 * drill — a due re-test is the highest-value question to answer, ahead
 * of drilling the weakest area. Otherwise the weakest measured topic
 * first (mastery below 80%); if nothing is measured yet, the topic
 * with the most unanswered bank questions; if every measured topic is
 * mastered, keep them warm with a mixed set.
 */
export function nextSession(
  topics: { id: string; name: string; short: string }[],
  mastery: Record<string, TopicMastery>,
  unansweredByTopic: Record<string, number>,
  dueReviewCount: number = 0
): NextSession {
  if (dueReviewCount > 0) {
    return {
      kind: "review",
      topicId: null,
      topicName: null,
      topicShort: null,
      headline: `Next session: review ${dueReviewCount} question${dueReviewCount === 1 ? "" : "s"}`,
      reason: `${dueReviewCount} question${dueReviewCount === 1 ? " is" : "s are"} due for spaced re-test — ${dueReviewCount === 1 ? "it was" : "they were"} missed before, and answering ${dueReviewCount === 1 ? "it" : "them"} right now is what makes the knowledge stick. A re-test passed here counts more than a new question anywhere else.`,
      actionLabel: "Start review drill →",
    };
  }
  const measured = topics.filter((t) => mastery[t.id]?.measured);
  const weak = measured
    .filter((t) => (mastery[t.id]?.pct ?? 0) < MASTERY_MASTERED_PCT)
    .sort((a, b) => (mastery[a.id]?.pct ?? 0) - (mastery[b.id]?.pct ?? 0));
  if (weak.length > 0) {
    const t = weak[0];
    const m = mastery[t.id];
    const acc = m.accuracy === null ? 0 : Math.round(m.accuracy * 100);
    return {
      kind: "drill",
      topicId: t.id,
      topicName: t.name,
      topicShort: t.short,
      headline: `Next session: ${t.name}`,
      reason: `Your weakest area — mastery ${m.pct}% on ${m.total} answers (${m.correct} right, ${acc}% accurate). A 5-question drill here moves your score more than anything else.`,
      actionLabel: `Start ${t.short} drill →`,
    };
  }
  if (measured.length > 0) {
    // Everything measured is mastered: keep the lowest of them warm
    // with a drill. A drill respects the ladder (a mixed set or timed
    // mock would bypass its lock), and it is the weakest link anyway.
    const lowest = [...measured].sort(
      (a, b) => (mastery[a.id]?.pct ?? 0) - (mastery[b.id]?.pct ?? 0)
    )[0];
    const m = mastery[lowest.id];
    return {
      kind: "warmup",
      topicId: lowest.id,
      topicName: lowest.name,
      topicShort: lowest.short,
      headline: "Next session: keep it warm",
      reason: `Every measured area is mastered at 80% or above — ${lowest.name} is the lowest at ${m.pct}%. A 5-question drill keeps it warm.`,
      actionLabel: `Start ${lowest.short} drill →`,
    };
  }
  // Nothing measured yet: point at the topic with the most unanswered
  // bank questions so mastery can start being measured.
  const unmeasured = [...topics].sort(
    (a, b) => (unansweredByTopic[b.id] ?? 0) - (unansweredByTopic[a.id] ?? 0)
  );
  const t = unmeasured[0];
  const needed = MASTERY_MIN_ANSWERS - (mastery[t.id]?.total ?? 0);
  return {
    kind: "measure",
    topicId: t.id,
    topicName: t.name,
    topicShort: t.short,
    headline: `Next session: ${t.name}`,
    reason: `No area has enough answers to measure mastery yet — answer ${needed} more question${needed === 1 ? "" : "s"} in ${t.name} and its mastery will appear. Start with a 5-question drill.`,
    actionLabel: `Start ${t.short} drill →`,
  };
}
