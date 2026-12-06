// Training paths — learning paths built from the question bank's own
// topic structure (QUALITY-BAR: lessons must map to the bank's topics
// so the curriculum and the questions agree).
//
// A path is one exam track: modules are the bank's sections/topics in
// bank order, lessons are the track's bites in each section. The lesson
// content is the existing bite (Learn paragraphs, key points, recall) —
// this module holds no content of its own and changes no bank content.
//
// One source of truth for training progress: `bitesDone` in ExamState
// (standing rule 6). Every progress figure on the Training view and the
// dashboard card is derived here from (sections, bites, bitesDone) —
// nothing is stored separately, so Training, the bites view and the
// dashboard can never disagree. A lesson counts as done when it has a
// `bitesDone` entry; completing a lesson goes through the same
// completeBite that the bites view uses.

import type { Bite } from "./bites";

export interface PathSection {
  id: string;
  name: string;
}

export interface PathModule {
  sectionId: string;
  sectionName: string;
  lessons: Bite[];
  doneCount: number;
  minutesTotal: number;
  minutesDone: number;
}

export interface PathProgress {
  total: number;
  done: number;
  /** 0–100, rounded; 0 when there is nothing to do. */
  pct: number;
  minutesTotal: number;
  minutesDone: number;
  /** Done lessons whose spaced review is due. */
  dueCount: number;
  /** First incomplete lesson in path order, or null when the path is complete. */
  nextLesson: Bite | null;
}

/** Completion state for bites, as stored in ExamState.bitesDone. */
export type DoneMap = Record<
  string,
  { date: string; reviews: number; nextDue: number } | undefined
>;

/**
 * Group a track's bites into modules, one per bank section, in bank
 * order. Sections with no bites are skipped so a path never shows an
 * empty module. Per-module done/minutes come from the same bitesDone
 * the bites view reads.
 */
export function buildModules(
  sections: PathSection[],
  bites: Bite[],
  bitesDone: DoneMap
): PathModule[] {
  return sections
    .map((s) => {
      const lessons = bites.filter((b) => b.sectionId === s.id);
      return {
        sectionId: s.id,
        sectionName: s.name,
        lessons,
        doneCount: lessons.filter((b) => bitesDone[b.id]).length,
        minutesTotal: lessons.reduce((sum, b) => sum + b.minutes, 0),
        minutesDone: lessons
          .filter((b) => bitesDone[b.id])
          .reduce((sum, b) => sum + b.minutes, 0),
      };
    })
    .filter((m) => m.lessons.length > 0);
}

/**
 * Path totals from its modules. nextLesson is the first incomplete
 * lesson in path order — the continue-where-you-left-off target.
 */
export function pathProgress(
  modules: PathModule[],
  bitesDone: DoneMap,
  now: number = Date.now()
): PathProgress {
  const lessons = modules.flatMap((m) => m.lessons);
  const done = lessons.filter((b) => bitesDone[b.id]);
  return {
    total: lessons.length,
    done: done.length,
    pct: lessons.length === 0 ? 0 : Math.round((done.length / lessons.length) * 100),
    minutesTotal: modules.reduce((sum, m) => sum + m.minutesTotal, 0),
    minutesDone: modules.reduce((sum, m) => sum + m.minutesDone, 0),
    dueCount: done.filter((b) => (bitesDone[b.id]?.nextDue ?? Infinity) <= now).length,
    nextLesson: lessons.find((b) => !bitesDone[b.id]) ?? null,
  };
}

/**
 * Coverage validation: the curriculum and the bank must agree, or the
 * lesson→drill link breaks. Returns a list of problems (empty = clean):
 * - a bite whose sectionId is not one of the track's bank sections;
 * - a bank section with no lessons (a module that could never open);
 * - a section with fewer than 5 bank questions (a drill needs 5 —
 *   startDrillFor refuses below that, so the lesson's practice link
 *   would dead-end);
 * - a duplicate bite id.
 */
export function validatePathCoverage(
  sections: PathSection[],
  bites: Bite[],
  questions: { topic: string }[]
): string[] {
  const problems: string[] = [];
  const sectionIds = new Set(sections.map((s) => s.id));
  const seenBites = new Set<string>();
  for (const b of bites) {
    if (!sectionIds.has(b.sectionId)) {
      problems.push(`bite ${b.id} names unknown section ${b.sectionId}`);
    }
    if (seenBites.has(b.id)) problems.push(`duplicate bite id ${b.id}`);
    seenBites.add(b.id);
  }
  for (const s of sections) {
    const lessons = bites.filter((b) => b.sectionId === s.id);
    if (lessons.length === 0) problems.push(`section ${s.id} has no lessons`);
    const pool = questions.filter((q) => q.topic === s.id).length;
    if (pool < 5) {
      problems.push(`section ${s.id} has only ${pool} bank questions (a drill needs 5)`);
    }
  }
  return problems;
}
