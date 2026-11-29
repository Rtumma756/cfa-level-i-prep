// State boards of accountancy — CPA licensure rules vary by state.
// Washington's rules below were verified Nov 28, 2026 against WAC 4-30-060
// and Washington State Board of Accountancy guidance (plus NASBA).
// Date-stamp: rules change — confirm with your own state board before
// applying. Fees are deliberately NOT stated here; confirm current
// amounts with the board. Add new states by appending to STATE_BOARDS;
// the "general" entry is the fallback for states not yet covered.

export interface LicensurePathway {
  id: "A" | "B" | "C";
  label: string;
  education: string;
  experience: string;
  note?: string;
}

export interface StateBoard {
  id: string;
  name: string;
  boardName: string;
  sitHours: string;
  sitPoints: string[];
  sitNote: string;
  pathways: LicensurePathway[];
  pathwayNote?: string;
  creditMonths: number;
  creditNote: string;
  ethics: string;
  experienceNote: string;
  cpe: string;
  quirks: string[];
  feeNote: string;
}

export const WASHINGTON_BOARD: StateBoard = {
  id: "wa",
  name: "Washington",
  boardName: "Washington State Board of Accountancy",
  sitHours: "120 semester hours (180 quarter hours)",
  sitPoints: [
    "Bachelor's degree or higher from an accredited college or university",
    "Accounting concentration: 24 semester hours in accounting subjects, at least 15 at the upper or graduate level",
    "24 semester hours in business administration subjects",
    "Business law, payroll accounting and accounting-software courses do not count toward the accounting requirement",
  ],
  sitNote:
    "180-day provision: you can sit up to 180 days before finishing your education, with a signed Certificate of Enrollment from your school stating you will meet the requirements within 180 days of your first sitting. Full proof is due within 210 days of that first sitting.",
  pathways: [
    {
      id: "A",
      label: "Option A — Bachelor's degree",
      education: "Bachelor's degree + accounting concentration",
      experience: "2 years — at least 24 months and 4,000 hours",
    },
    {
      id: "B",
      label: "Option B — Master's / post-baccalaureate degree",
      education: "Post-baccalaureate degree + accounting concentration",
      experience: "1 year — at least 12 months and 2,000 hours",
    },
    {
      id: "C",
      label: "Option C — Bachelor's + 30 extra hours",
      education: "Bachelor's degree + 30 extra semester hours + accounting concentration",
      experience: "1 year — at least 12 months and 2,000 hours",
      note: "Option C expires December 31, 2035 — it will not be available after that date.",
    },
  ],
  creditMonths: 36,
  creditNote:
    "36-month rolling credit window from the score release date of your first pass — longer than the 30-month standard in most states. NASBA notes that Washington allows no exceptions to this window.",
  ethics:
    "Before licensure, pass the 8-hour AICPA Code of Professional Conduct course “For Licensure” with a score of 90% or better.",
  experienceNote:
    "Experience must fall within the 8 years before you apply, and be verified by a CPA who has held a valid licence for at least 5 years. Public accounting, industry, government and (in some cases) academia all count.",
  cpe: "120 CPE hours every 3 years, at least 20 hours each year, including a 4-hour board-approved Washington ethics course. Licence renews every 3 years.",
  quirks: [
    "The board issues no new licences between November 1 and December 31 — plan your application around that window.",
    "No US citizenship or in-state residency required; minimum age 18.",
  ],
  feeNote:
    "Washington board application and education-evaluation fees change — confirm the current amounts with the Washington State Board of Accountancy before you apply.",
};

export const GENERIC_STATE_BOARD: StateBoard = {
  id: "general",
  name: "General — most states",
  boardName: "your state Board of Accountancy",
  sitHours: "120 semester hours (varies by state)",
  sitPoints: [
    "Bachelor's degree or higher, with an accounting concentration",
    "Most states: 24 semester hours in accounting (15 at the upper level) + 24 in business",
    "Some states require the full 150 hours before you can sit — check your board",
  ],
  sitNote:
    "Many states let you sit before finishing your education (often within 120–180 days of completion). Check your board's exact rule.",
  pathways: [],
  pathwayNote:
    "Licensure pathways vary by state — most require 150 semester hours and about 1 year of verified experience. Pick your state above for the exact rules.",
  creditMonths: 30,
  creditNote:
    "30-month rolling credit window from the score release date to pass the remaining sections (most states; 36 months in Indiana, South Carolina and Washington; Hawaii 18 months from the exam date). The clock starts the day your first section's score is released.",
  ethics:
    "Licensure needs an ethics exam in many states (commonly the AICPA Code of Professional Conduct course) plus experience — requirements vary by state.",
  experienceNote:
    "Most states require about 1 year of verified experience, gained recently and verified by a licensed CPA. Check your board's exact rule.",
  cpe: "Most states require ongoing CPE (commonly 120 hours every 3 years) to keep the licence active.",
  quirks: [],
  feeNote:
    "State board application and education-evaluation fees vary by state — confirm the current amounts with your board before you apply.",
};

// Washington is first (and the default) because the user asked for it.
// Add more states here as they are researched — the picker renders this list.
export const STATE_BOARDS: StateBoard[] = [WASHINGTON_BOARD, GENERIC_STATE_BOARD];

export function getStateBoard(id: string): StateBoard {
  return STATE_BOARDS.find((b) => b.id === id) ?? GENERIC_STATE_BOARD;
}

// ---- Question rotation (drills / mocks / mixed sets / daily quiz) ----
// One record per question the user has answered in a drill, mock, mixed
// set or daily quiz, persisted in the per-exam state (exam-prep-v3) so a
// set never silently repeats the same questions. Bank practice answers
// are NOT duplicated here: they already live in ExamState.practice, and
// pickFresh() reads both sources, so a bank answer counts as seen too.
// Keyed by String(question id); question ids overlap across tracks, but
// each track keeps its own map, so they can never collide.
export interface SeenEntry {
  // Epoch ms of the most recent attempt — drives "least recently seen".
  last: number;
  // Whether the most recent attempt was wrong — wrong answers are
  // reviewed before long-unseen correct ones.
  wrong: boolean;
}

export type SeenMap = Record<string, SeenEntry>;

function shuffleCopy<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Freshness order for one question: 0 = never seen, 1 = last attempt
// wrong, 2 = seen and last answered correctly. Within rank 2 the
// least-recently-seen comes first; every other tie is shuffled, so two
// draws from the same pool still differ.
function freshnessRank(
  key: string,
  seen: SeenMap,
  practice: Record<string, boolean>
): { rank: number; last: number } {
  const s = seen[key];
  if (s) return { rank: s.wrong ? 1 : 2, last: s.last };
  const p = practice[key];
  if (p === undefined) return { rank: 0, last: 0 };
  // Bank answer with no drill/mock record: seen long ago (last 0), so it
  // sorts ahead of recently-answered correct questions but behind
  // never-seen and wrong ones.
  return { rank: p ? 2 : 1, last: 0 };
}

// Pick up to n questions from a pool, freshest first. Pool size and n
// are read from the caller — never hardcoded — so the pick stays correct
// as the banks grow. Returns allSeen=true when every question in the
// pool has been answered at least once (via seen or bank practice), so
// the UI can say so instead of silently repeating.
export function pickFresh<T extends { id: number | string }>(
  pool: T[],
  n: number,
  seen: SeenMap,
  practice: Record<string, boolean> = {}
): { picked: T[]; allSeen: boolean } {
  const ranked = shuffleCopy(pool).map((q) => ({
    q,
    ...freshnessRank(String(q.id), seen, practice),
  }));
  const allSeen = pool.length > 0 && ranked.every((r) => r.rank > 0);
  ranked.sort((a, b) => a.rank - b.rank || a.last - b.last);
  return { picked: ranked.slice(0, Math.max(0, n)).map((r) => r.q), allSeen };
}

// Stamp every question the user actually answered in a finished set:
// answers maps question id -> chosen option index. Unanswered questions
// are left untouched, so an abandoned set teaches nothing.
export function recordSeen(
  seen: SeenMap,
  questions: { id: number | string; answer: number }[],
  answers: Record<string | number, number>
): SeenMap {
  const now = Date.now();
  const next: SeenMap = { ...seen };
  for (const q of questions) {
    const picked = answers[q.id];
    if (picked === undefined) continue;
    next[String(q.id)] = { last: now, wrong: picked !== q.answer };
  }
  return next;
}

// Single-question version, for the daily quiz (answered one click at a
// time, with no finish handler to batch the recording).
export function recordOneSeen(seen: SeenMap, qid: number | string, wrong: boolean): SeenMap {
  return { ...seen, [String(qid)]: { last: Date.now(), wrong } };
}

// ---- Free-text (short-answer / knowledge-test) questions ----
// A free-text answer is self-scored against the model answer's key
// points, Interview Prep keyword-rubric style: the user checks which
// key points their answer covered. 60% — the same bar as the drill
// pass mark — counts as correct, below it as wrong.
export const FREE_TEXT_PASS_PCT = 60;

// Self-score from a key-point checklist: covered of total, or null when
// the item has no key points (nothing to score against).
export function freeTextScorePct(covered: number, total: number): number | null {
  if (total <= 0) return null;
  return Math.round((covered / total) * 100);
}

// Pick a MIX of MCQ and free-text questions, freshest first within each
// type: nMcq multiple-choice + nFree free-text. The SELECTED set is the
// freshest per type (unseen, then wrong, then least-recently seen);
// presentation order is then shuffled so the two types interleave and
// repeat draws differ. If one type is short, the other fills the gap —
// a set never comes up short while questions of the other type remain
// unseen — unless allowFill is false, in which case the set comes up
// short honestly instead of substituting the other type (used for
// MCQ-only mocks, where a free-text substitute would break the format).
// allSeen is true only when the whole pool (both types) has
// been answered at least once.
export function pickMixed<T extends { id: number | string }>(
  pool: T[],
  nMcq: number,
  nFree: number,
  seen: SeenMap,
  practice: Record<string, boolean> = {},
  isFree: (q: T) => boolean = () => false,
  allowFill = true
): { picked: T[]; allSeen: boolean } {
  const mcqPool = pool.filter((q) => !isFree(q));
  const freePool = pool.filter(isFree);
  const mcqPick = pickFresh(mcqPool, nMcq, seen, practice).picked;
  const freePick = pickFresh(freePool, nFree, seen, practice).picked;
  const picked: T[] = [...mcqPick, ...freePick];
  const pickedIds = new Set(picked.map((q) => String(q.id)));
  const total = Math.max(0, nMcq + nFree);
  if (allowFill && picked.length < total) {
    // One type ran short: top up from the other type's leftovers,
    // freshest first, so the set still reaches its size.
    const rest = pickFresh(
      pool.filter((q) => !pickedIds.has(String(q.id))),
      total - picked.length,
      seen,
      practice
    ).picked;
    picked.push(...rest);
  }
  const allSeen = pickFresh(pool, pool.length, seen, practice).allSeen;
  return { picked: shuffleCopy(picked), allSeen };
}

// Stamp a finished set that mixes MCQ and free-text items. Each entry
// says whether the question was attempted and whether the attempt was
// wrong: MCQ compares the picked option with the answer; free-text uses
// the self-score (unscored but attempted counts as wrong — the knowledge
// was not demonstrated). Unattempted questions are left untouched.
export function recordSeenMixed(
  seen: SeenMap,
  entries: { id: number | string; attempted: boolean; wrong: boolean }[]
): SeenMap {
  const now = Date.now();
  const next: SeenMap = { ...seen };
  for (const e of entries) {
    if (!e.attempted) continue;
    next[String(e.id)] = { last: now, wrong: e.wrong };
  }
  return next;
}
