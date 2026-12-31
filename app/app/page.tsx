"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EXAMS, EXAM_WINDOWS, FACTS, CPA_FACTS, DISCIPLINES, type ExamId, type SecurityFacts, type Topic } from "@/lib/exams";
import { topicMastery, nextSession, MASTERY_MIN_ANSWERS, MASTERY_MASTERED_PCT, type TopicMastery, type NextSession } from "@/lib/mastery";
import { applyReviewOutcomes, dueReviewIds, reviewCounts, reviewStatusByTopic, orderDueReviews, formatDueIn, DAY_MS, type ReviewMap } from "@/lib/spaced-repetition";
import { analyzeTopicWeakness, type TopicWeakness, type WeaknessDifficulty } from "@/lib/weakness";
import { buildNotebook, notebookSummary, groupNotebook, bumpMissCounts, bumpMissCountForBankAnswer, DIFFICULTY_LABELS, type NotebookEntry, type NotebookGroupBy, type MissCounts } from "@/lib/notebook";
import { buildStudySchedule, forecastReadiness, planTargetMs, addCalendarDays, calendarDaysBetween, FORECAST_READY_SCORE, type StudySchedule, type ReadinessForecast } from "@/lib/schedule";
import { simulationSessionCount, simulationBreakSeconds, simulationSessionSeconds, simulationWeakTopics, buildSimulationReport, SIMULATION_CFA_SESSION_SIZE, SIMULATION_PACE_SECONDS, SIMULATION_CPA_SESSION_SECONDS, type SimulationReport, type SimulationTopicOutcome } from "@/lib/simulation";
import { startLevel, stepLevel, pickAdaptiveQuestion, summarizeAdaptivePath, ADAPTIVE_LEVEL_LABELS, ADAPTIVE_DRILL_SIZE, type AdaptiveLevel, type AdaptiveStep, type AdaptivePathSummary } from "@/lib/adaptive";
import { MEMORY_SCIENCE, FEATURE_MAP } from "@/lib/training";
import { STATE_BOARDS, getStateBoard, pickFresh, pickMixed, recordOneSeen, recordSeenMixed, FREE_TEXT_PASS_PCT, freeTextScorePct, type SeenEntry } from "@/lib/states";
import * as MockProgress from "@/lib/mock-progress";
import { TIMED_PACE_SECONDS, timedMockSeconds, mockPlan, fullMockCopy, deadlineFrom, remainingSeconds, currentWarning, warningLabel, warningThresholds, cascadeDeadlines, expiryLocalDate, longestGaps, type FirstAnswer, type AnswerGap } from "@/lib/mock-timer";
import { localDateStr, todayLocal, yesterdayLocal, nextStreak } from "@/lib/dates";
import { reconcileExamCounters, totalAttemptsAnswered } from "@/lib/progress-counts";
import { buildModules, pathProgress, type PathModule } from "@/lib/paths";
import type { Question } from "@/lib/questions";
import type { TbsTask } from "@/lib/cpa-questions";
import LiveVoiceAnswer from "@/components/LiveVoiceAnswer";
import Genie from "@/components/Genie";
import type { GenieArea, GenieContext } from "@/lib/genie";

type View =
  | "dashboard"
  | "plan"
  | "guides"
  | "bites"
  | "paths"
  | "practice"
  | "mistakes"
  | "flashcards"
  | "readiness"
  | "training"
  | "method"
  | "guide"
  | "formulas";

interface MockResult {
  date: string;
  score: number;
  total: number;
  pct: number;
  kind: "timed" | "mixed" | "full" | "external";
  provider?: string;
  /** Set when this result came from an exam-condition simulation (Priority 6) — a full mock sat under exam rules. */
  simulation?: boolean;
  /** Option D (Dec 23 2026): active seconds used (pause/break excluded, capped at session total). */
  timeUsedSeconds?: number;
  /** Timed practice mock that was paused — taken, but excluded from best/ladder/readiness/Genie. */
  paused?: boolean;
  /** Clock expired (incl. expiry while away) rather than manual submit. */
  autoSubmitted?: boolean;
  /** Passive pace: longest gaps before first answers, honestly labelled gaps. */
  slowestGaps?: AnswerGap[];
  /** Pace equalisation (Dec 24 2026): 2 = Full/Simulation sat at the
   *  equalised real pace. Absent on pre-equalisation results, which
   *  stay in history but stop setting the best once a v2 result exists
   *  (lib/mock-progress.ts legacy-best rule). */
  paceVersion?: 2;
}

type AttemptMode = "timed" | "full" | "sim";
interface FreeTextEntry { text: string; revealed: boolean; covered: Record<number, boolean>; }
/** The single active timed attempt (Option D). Persisted to
 *  localStorage so refresh/background resumes against the wall-clock
 *  deadline instead of losing the mock. */
interface AttemptMeta {
  id: string;
  exam: ExamId;
  mode: AttemptMode;
  section: string;
  session: number;
  phase: "running" | "scoring" | "break";
  totalSeconds: number;
  deadlineMs: number | null;
  breakDeadlineMs: number | null;
  session2DeadlineMs: number | null;
  paused: boolean;
  pausedEver: boolean;
  pausedRemaining: number;
  /** Active seconds banked before the current session. */
  baseActiveSeconds: number;
  announced: number[];
  autoSubmitted: boolean;
  expiryDate: string | null;
  sessionTimes: number[];
  sessionCounts: number[];
  /** Pace version stamped at start (Dec 24 2026): 2 for Full/
   *  Simulation attempts started after equalisation. An attempt
   *  persisted before the change has no stamp and finishes — and
   *  records — as legacy, under the rules it started with. */
  paceVersion?: 2;
}
interface AttemptRecord extends AttemptMeta {
  version: 1;
  questionIds: number[];
  answers: Record<string, number>;
  freeText: Record<string, FreeTextEntry>;
  firstAnswers: Record<string, FirstAnswer>;
}
const ATTEMPT_KEY = "exam-prep-active-attempt-v1";

interface FlashState {
  grade: string;
  due: number;
  reviews: number;
}

interface BiteState {
  date: string;
  reviews: number;
  nextDue: number;
}

interface ExamState {
  enrolled: boolean;
  nts: boolean;
  examWindowId: string;
  discipline: string;
  sectionOrder: string[];
  hoursPerWeek: number;
  planSet: boolean;
  topicsDone: Record<string, string>;
  hoursLogged: number;
  practice: Record<string, boolean>;
  // Selected option per bank question id (persisted so marks and
  // explanations survive a refresh); practice only stores correctness.
  practiceSelected: Record<string, number>;
  practiceAnswered: number;
  // Every practice question answered anywhere: bank + daily quiz + drill
  // + mixed set + timed mock + full mock + TBS parts. Used by the
  // "Weak-area drills" counts practice generally.
  attemptsAnswered: number;
  // Rotation history: every question answered in a drill, mock, mixed
  // set or daily quiz, keyed by question id. Drives pickFresh() so sets
  // prefer unseen questions, then ones answered wrong, then the
  // least-recently-seen. Bank answers are NOT duplicated here — they
  // already live in `practice` and pickFresh() reads both.
  seen: Record<string, SeenEntry>;
  // Spaced repetition (Priority 2): the 1 / 3 / 7-day re-test schedule
  // for questions answered wrong, keyed by question id. A correct
  // re-test advances the interval; a wrong answer resets it to 1 day
  // and marks the item as a failed re-test. Graduated items are removed.
  reviews: ReviewMap;
  // Mistake notebook (Priority 4): how many times each question was
  // missed, keyed by question id. Every wrong answer in a finished set
  // (drill, mixed, mock, daily quiz) counts once; a wrong bank answer
  // counts once per verdict change to wrong, so re-scoring the same
  // written answer never inflates it. A question already wrong before
  // the notebook arrived counts once via the fallback in lib/notebook.
  missCounts: MissCounts;
  mockResults: MockResult[];
  flash: Record<string, FlashState>;
  planWeeksDone: Record<string, boolean>;
  sectionsPassed: Record<string, string>;
  firstPassDate: string;
  ethicsDone: boolean;
  stateBoardId: string;
  pathway: string;
  bitesDone: Record<string, BiteState>;
  drill: Record<string, { best: number; passed: boolean }>;
  streakLast: string;
  streakCount: number;
  tbs: Record<string, number>;
}

interface RootState {
  exam: ExamId;
  cfa: ExamState;
  cpa: ExamState;
  cism: ExamState;
  cissp: ExamState;
  databricks: ExamState;
}

const STORAGE_KEY = "exam-prep-v3";
const LEGACY_KEY = "cfa-prep-v1";

function defaultExamState(exam: ExamId): ExamState {
  return {
    enrolled: false,
    nts: false,
    examWindowId: exam === "cfa" ? "may2027" : "far",
    discipline: "",
    sectionOrder: exam === "cpa" ? ["far", "aud", "reg"] : [],
    hoursPerWeek: exam === "cism" || exam === "cissp" || exam === "databricks" ? 10 : 12,
    planSet: false,
    topicsDone: {},
    hoursLogged: 0,
    practice: {},
    practiceSelected: {},
    practiceAnswered: 0,
    attemptsAnswered: 0,
    seen: {},
    reviews: {},
    missCounts: {},
    mockResults: [],
    flash: {},
    planWeeksDone: {},
    sectionsPassed: {},
    firstPassDate: "",
    ethicsDone: false,
    stateBoardId: exam === "cpa" ? "wa" : "",
    pathway: "",
    bitesDone: {},
    drill: {},
    streakLast: "",
    streakCount: 0,
    tbs: {},
  };
}

const DEFAULT_ROOT: RootState = {
  exam: "cfa",
  cfa: defaultExamState("cfa"),
  cpa: defaultExamState("cpa"),
  cism: defaultExamState("cism"),
  cissp: defaultExamState("cissp"),
  databricks: defaultExamState("databricks"),
};

// "Non-empty" stored progress: any real activity in one exam track —
// bank answers, drill/mixed/mock attempts, a mock result, a guide,
// bite, flashcard or TBS done, hours logged, a section passed, a plan
// week ticked, or enrolment/plan set. Used on load to offer the
// first-visit choice instead of silently showing a previous session's
// progress as if it were the new guest's.
function examHasActivity(s: ExamState): boolean {
  return (
    s.practiceAnswered > 0 ||
    s.attemptsAnswered > 0 ||
    s.mockResults.length > 0 ||
    Object.keys(s.topicsDone).length > 0 ||
    Object.keys(s.bitesDone).length > 0 ||
    Object.keys(s.flash).length > 0 ||
    s.hoursLogged > 0 ||
    Object.keys(s.drill).length > 0 ||
    Object.keys(s.tbs).length > 0 ||
    Object.keys(s.sectionsPassed).length > 0 ||
    Object.keys(s.planWeeksDone).length > 0 ||
    s.enrolled ||
    s.planSet
  );
}

const NAV: { id: View; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "plan", label: "Study plan", icon: "▦" },
  { id: "guides", label: "Guides", icon: "▤" },
  { id: "bites", label: "Bite-size lessons", icon: "◐" },
  { id: "paths", label: "Training paths", icon: "▸" },
  { id: "practice", label: "Practice & mock", icon: "✎" },
  { id: "mistakes", label: "Mistake notebook", icon: "✗" },
  { id: "flashcards", label: "Flashcards", icon: "▣" },
  { id: "readiness", label: "Readiness", icon: "◎" },
  { id: "training", label: "Training sites", icon: "⧉" },
  { id: "method", label: "Study method", icon: "✦" },
  { id: "guide", label: "Exam guide", icon: "ℹ" },
  { id: "formulas", label: "Rules & formulas", icon: "ƒ" },
];

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
}

// Compact date range for the week-by-week plan table: "Dec 5–11, 2026"
// when both ends share a month, "Dec 30 – Jan 5, 2027" across months,
// full years on both ends when the range spans a year boundary. Same
// dates as fmtDate, shorter — so the table fits 390px without hiding
// the Type column behind a horizontal scroll (benchmark: every label
// legible at 390px, no clipped pills).
function fmtRange(from: Date, to: Date): string {
  const m = { month: "short", day: "numeric" } as const;
  const fromMd = from.toLocaleDateString("en-CA", m);
  const toMd = to.toLocaleDateString("en-CA", m);
  if (from.getFullYear() !== to.getFullYear()) {
    return `${fromMd}, ${from.getFullYear()} – ${toMd}, ${to.getFullYear()}`;
  }
  if (from.getMonth() === to.getMonth()) {
    return `${fromMd}–${to.getDate()}, ${from.getFullYear()}`;
  }
  return `${fromMd} – ${toMd}, ${from.getFullYear()}`;
}

function daysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return calendarDaysBetween(now.getTime(), target.getTime());
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Free-text (short-answer / knowledge-test) questions: the exam workers'
// schema. `type` is optional and defaults to 'mcq', so every existing
// question is untouched; free-text items carry a model answer plus the
// key points the self-score checks against.
type BankQ = Question & { type?: "mcq" | "free"; modelAnswer?: string; keyPoints?: string[] };
function isFreeQ(q: Question): boolean {
  // The workers' schema tags free-text items type: 'free' (with
  // options [] and answer -1); the -1 fallback catches a free item
  // whose tag was missed, so it can never fall into the MCQ branch.
  return (q as BankQ).type === "free" || q.answer === -1;
}
function freePoints(q: Question): string[] {
  return (q as BankQ).keyPoints ?? [];
}
function modelAnswerOf(q: Question): string {
  return (q as BankQ).modelAnswer ?? "";
}

// Set mixes (MCQ + free-text). Drills and the daily set draw 3 + 2 in
// every exam; mixed sets keep the same 3:2 ratio at 20 questions.
// Mocks follow each exam's real format: CFA, CISM, and Databricks are MCQ-only in
// real life, so their mocks are MCQ-only (20 MCQ, no free-text);
// CPA mocks include simulation-style constructed response and CISSP
// mocks include scenario-based items.
const DRILL_MIX = { mcq: 3, free: 2 };
// CFA full mock: 2 sessions x 25 questions = 50 presented. The bank is
// 150 questions — the mock must draw exactly the 50 it presents, so the
// result is scored out of 50, never out of the whole bank.
const CFA_FULL_MOCK_SIZE = 50;
const MIXED_MIX = { mcq: 12, free: 8 };
const MOCK_MIX: Record<ExamId, { mcq: number; free: number }> = {
  cfa: { mcq: 20, free: 0 },
  cism: { mcq: 20, free: 0 },
  databricks: { mcq: 20, free: 0 },
  cpa: { mcq: 14, free: 6 },
  cissp: { mcq: 14, free: 6 },
};

// Hours display: up to 1 decimal, trailing ".0" trimmed — 2.5 shows as
// 2.5, not 3. (UAT #14: Math.round logged hours up.)
function fmtHours(n: number): string {
  return n.toFixed(1).replace(/\.0$/, "");
}

function fmtClock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Time warnings (Option D): thresholds by session length, naming
// blanks remaining. Visual only — the single live region in the
// sticky bar announces once per threshold, never per second.
function TimeAlmostUpWarning({ seconds, total, blanks, timed }: { seconds: number; total: number; blanks: number; timed?: boolean }) {
  if (seconds <= 0) return null;
  const crossed = warningThresholds(total, !!timed).filter((t) => seconds <= t);
  if (crossed.length === 0) return null;
  const threshold = Math.min(...crossed);
  const final = seconds <= 60;
  return (
    <div className={`alert ${final ? "alert-danger" : "alert-warning"} mt-2 mb-0`} data-testid={final ? "time-final-countdown" : "time-almost-up-warning"} aria-hidden="true">
      ⏰ {warningLabel(threshold)} — {fmtClock(seconds)} left · {blanks} question{blanks === 1 ? "" : "s"} still blank. Your mock will auto-submit when the timer reaches 0:00{blanks > 0 ? " — a guess beats a blank" : ""}.
    </div>
  );
}

// Sticky timer bar: clock + answered/total (MCQ + written + TBS) +
// submit stay visible while scrolling the one-page question list,
// on phone and desktop. One live region announces warnings once.
function StickyTimerBar(props: {
  label: string; seconds: number; total: number; answered: number; totalQuestions: number;
  announce: string; submitLabel: string; onSubmit: () => void;
  paused?: boolean; onPause?: () => void; onResume?: () => void;
}) {
  const blanks = Math.max(0, props.totalQuestions - props.answered);
  return (
    <div className="mock-sticky-bar" data-testid="mock-sticky-bar">
      <span className="fw-bold small">{props.label}</span>
      <span className={`fs-5 fw-bold ${props.seconds <= 60 && !props.paused ? "text-danger" : ""}`}>⏱ {fmtClock(props.seconds)}{props.paused ? " (paused)" : ""}</span>
      <span className="badge text-bg-primary">{props.answered} / {props.totalQuestions} answered{blanks > 0 ? ` · ${blanks} blank` : ""}</span>
      <span className="visually-hidden" role="status" aria-live="polite">{props.announce}</span>
      {props.onPause && !props.paused && <button className="btn btn-outline-secondary btn-sm" onClick={props.onPause}>Pause</button>}
      {props.onResume && props.paused && <button className="btn btn-primary btn-sm" onClick={props.onResume}>Resume mock</button>}
      <button className="btn btn-success btn-sm" onClick={props.onSubmit}>{props.submitLabel}</button>
      <div className="progress progress-thin w-100" role="progressbar" aria-valuenow={props.seconds} aria-valuemin={0} aria-valuemax={props.total}>
        <div className="progress-bar" style={{ width: `${props.total > 0 ? Math.min(100, (props.seconds / props.total) * 100) : 0}%` }} />
      </div>
    </div>
  );
}

function resultExtras(m: MockResult): string {
  const bits: string[] = [];
  if (m.paused) bits.push("paused");
  if (m.autoSubmitted) bits.push("auto-submitted");
  if (m.timeUsedSeconds !== undefined) bits.push(`time used ${fmtClock(m.timeUsedSeconds)}`);
  return bits.length ? ` (${bits.join(" · ")})` : "";
}

const CPA_SECTION_HOURS_MID: Record<string, number> = {
  far: 135, aud: 110, reg: 110, bar: 90, isc: 90, tcp: 90,
};
const CFA_MIDW: Record<string, number> = {
  ethics: 12.5, quant: 12.5, economics: 7.5, fsa: 12.5, corporate: 7.5,
  equities: 12.5, "fixed-income": 12.5, derivatives: 7.5, alternatives: 7.5, portfolio: 10,
};
const BITE_REVIEW_DAYS = [1, 3, 7, 14];
const DRILL_PASS = 60;

// Adaptive difficulty (Priority 7): one run of a topic drill on a
// measured topic. `level` is the level of the current question,
// `streak` the consecutive right answers at the current run, `steps`
// the scored questions so far (the final question's step is recorded
// at submit, since the drill ends there rather than on a Next click).
interface AdaptiveRun {
  startLevel: AdaptiveLevel;
  level: AdaptiveLevel;
  streak: number;
  steps: AdaptiveStep[];
}

// Exam guide for the security tracks (CISM / CISSP) — renders the grounded
// facts object: domains table, then one card per facts field.
function SecurityGuide({ facts, sections }: { facts: SecurityFacts | null; sections: Topic[] }) {
  if (!facts) return null;
  return (
    <div>
      <div className="card p-3 mb-3">
        <h3 className="h5">The domains</h3>
        <p className="small text-muted">{facts.structure}</p>
        {/* Desktop table (md+). On phones the same domains render as
            stacked cards below — the 4-column table runs past 390px on
            the longer domain names (benchmark: every label legible,
            no hidden column). */}
        <div className="table-responsive d-none d-md-block">
          <table className="table table-hover">
            <thead>
              <tr><th>Domain</th><th>Exam weight</th><th>Questions</th><th>Study hours</th></tr>
            </thead>
            <tbody>
              {sections.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.short} — {s.name}</strong></td>
                  <td><span className="badge text-bg-primary">{s.weight}</span></td>
                  <td>{s.questions}</td>
                  <td>{s.hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Mobile stacked cards (<md): same data, nothing hidden. */}
        <div className="d-md-none d-grid gap-2">
          {sections.map((s) => (
            <div key={s.id} className="border rounded p-3">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <strong>{s.short} — {s.name}</strong>
                <span className="badge text-bg-primary flex-shrink-0">{s.weight}</span>
              </div>
              <div className="d-flex flex-wrap gap-2 mt-2">
                <span className="badge badge-soft">{s.questions}</span>
                <span className="badge badge-soft">{s.hours}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="small text-muted mb-0">{facts.format}</p>
      </div>
      <div className="row g-3">
        <div className="col-md-6">
          <div className="card p-3 h-100">
            <h3 className="h5">Fees</h3>
            <p className="mb-0">{facts.fees}</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-3 h-100">
            <h3 className="h5">Scheduling</h3>
            <p className="mb-0">{facts.scheduling}</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-3 h-100">
            <h3 className="h5">After you pass — endorsement</h3>
            <p className="mb-0">{facts.endorsement}</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-3 h-100">
            <h3 className="h5">Keeping the certification — CPE</h3>
            <p className="mb-0">{facts.maintenance}</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-3 h-100">
            <h3 className="h5">Pass rates</h3>
            <p className="mb-0">{facts.passRates}</p>
          </div>
        </div>
        <div className="col-md-12">
          <div className="card p-3">
            <h3 className="h5">Exam outline — what changed</h3>
            <p className="mb-0">{facts.outlineNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [root, setRoot] = useState<RootState>(DEFAULT_ROOT);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("dashboard");
  const [areaIdx, setAreaIdx] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);
  const toastId = useRef(0);
  // Reset progress uses a two-step in-app confirm (arm, then click again),
  // not window.confirm: native dialogs are auto-dismissed by automated
  // browsers and some in-app web views, which made the old button look
  // inert — the confirm never returned true, so nothing was ever cleared.
  const [resetArmed, setResetArmed] = useState(false);
  const resetTimerRef = useRef<number | null>(null);
  // Progress from a previous session was found in this browser on
  // load: shown as a first-visit choice (Continue / Start fresh) —
  // never silently wiped, never silently adopted. A flag only: the
  // counts in the banner are derived LIVE from the same `root` record
  // as the dashboard (Dec 4 UAT fix — the load-time snapshot froze at
  // e.g. "132 questions answered" while the user kept answering).
  // False when storage was empty or the user has already chosen.
  const [foundPriorProgress, setFoundPriorProgress] = useState(false);

  const exam = root.exam;
  const cfg = EXAMS[exam];
  const state = root[exam];
  const TARGET_HOURS = cfg.targetHours;
  const MOCK_BENCHMARK = cfg.mockBenchmark;

  // Guide state
  const [topicFilter, setTopicFilter] = useState("");
  const [topicSort, setTopicSort] = useState<"weight" | "name" | "questions">("weight");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const guideRef = useRef<HTMLDivElement | null>(null);
  const drillRef = useRef<HTMLDivElement | null>(null);
  const [formulaFilter, setFormulaFilter] = useState("");

  // Bites state
  const [activeBite, setActiveBite] = useState<string | null>(null);
  const [biteFlipped, setBiteFlipped] = useState(false);

  // Training paths state — the 3-step flow (1 Choose your path →
  // 2 Learn → 3 Practice & track). pathLesson is the open lesson in
  // the Training view; pathReturn is the lesson to return to after a
  // drill started from Training (the bites view has its own biteReturn).
  const [pathStep, setPathStep] = useState<1 | 2 | 3>(1);
  const [pathLesson, setPathLesson] = useState<string | null>(null);
  const [pathLessonFlipped, setPathLessonFlipped] = useState(false);
  const [pathReturn, setPathReturn] = useState<string | null>(null);
  const pathTouchXRef = useRef<number | null>(null);
  const [dailyQs, setDailyQs] = useState<Question[] | null>(null);
  // Daily-quiz result once finished (#6): MCQ graded + written items
  // self-scored, shown as a score summary with the streak.
  const [dailyDone, setDailyDone] = useState<{ score: number; total: number; pct: number } | null>(null);

  // Practice state — bank answers are namespaced by exam ("cfa:1") so an
  // answer given on one track can never show up as answered on another.
  // Drill / mixed / quiz attempts keep their own maps and never write here.
  const [practiceTopic, setPracticeTopic] = useState("all");
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [quizSelected, setQuizSelected] = useState<Record<string, number>>({});
  const [quizRevealed, setQuizRevealed] = useState<Record<string, boolean>>({});
  // 💡 Idea hints: per-question open/closed, keyed like the answer maps.
  // Hints only ever render on practice modes (drill / daily set / mixed /
  // full-list practice) — never on timed mocks or the full mock.
  const [hintOpen, setHintOpen] = useState<Record<string, boolean>>({});
  const [biteReturn, setBiteReturn] = useState<string | null>(null);
  // Submission guards: a finish handler must log exactly one result even
  // if it is invoked twice (double-click, timer firing as the user submits).
  const mockSubmittedRef = useRef(false);
  const mixedSubmittedRef = useRef(false);
  const drillSubmittedRef = useRef(false);
  const fullSubmittedRef = useRef(false);
  const simSubmittedRef = useRef(false);
  const [mockQs, setMockQs] = useState<Question[] | null>(null);
  const [mockAnswers, setMockAnswers] = useState<Record<number, number>>({});
  const [mockSeconds, setMockSeconds] = useState(0);
  const [mockDone, setMockDone] = useState<MockResult | null>(null);
  const [mockReview, setMockReview] = useState(false);
  // Full-mock wrong-answer review: open by default after submit (#11).
  const [fullReview, setFullReview] = useState(true);
  // Drill
  const [drillTopic, setDrillTopic] = useState(cfg.sections[0]?.id ?? "");
  // "topic" = the usual 5-question drill on one section; "review" = a
  // spaced-repetition drill drawn from the questions due for re-test;
  // "weakness" = a Priority 3 drill drawn from the questions missed in
  // one weak area, weakest first; "notebook" = a Priority 4 drill
  // drawn from the mistake notebook (one question for "Review this", up
  // to 5 for a group). The filtered modes write no per-section drill
  // record and cannot unlock the mixed set; the bank record, the review
  // schedule and the miss counts still move through bankOutcomePatch.
  const [drillMode, setDrillMode] = useState<"topic" | "review" | "weakness" | "notebook">("topic");
  // Priority 3 — dashboard toggles: which weak area's breakdown is open
  // (one at a time, so the screen stays short), and whether the Due for
  // review card lists the scheduled questions with their due dates.
  const [weakOpenTopic, setWeakOpenTopic] = useState<string | null>(null);
  const [showReviewList, setShowReviewList] = useState(false);
  const [showAllScheduleDays, setShowAllScheduleDays] = useState(false);
  // Priority 4 — mistake notebook toggles: how the notebook groups its
  // entries, and which entry's answer is open (one at a time, so the
  // screen stays short).
  const [notebookGroupBy, setNotebookGroupBy] = useState<NotebookGroupBy>("topic");
  const [notebookOpenId, setNotebookOpenId] = useState<number | null>(null);
  // Keep the drill section in sync with the exam. drillTopic is initialized
  // once from the default exam, so after a reload that hydrates a different
  // persisted exam it would otherwise hold a stale section id from the old
  // exam — and the first drill would fail with "Not enough questions" even
  // though the selector shows the new exam's first section. switchExam
  // resets it too; this covers the boot-hydration path.
  useEffect(() => {
    setDrillTopic(cfg.sections[0]?.id ?? "");
  }, [exam]);
  const [drillQs, setDrillQs] = useState<Question[] | null>(null);
  // True when the running drill was drawn from a section whose whole bank
  // has already been seen — shown honestly above the questions.
  const [drillAllSeen, setDrillAllSeen] = useState(false);
  // Free-text answers are session-only (typed answer, revealed model
  // answer, checked key points), keyed by set + question id. Only the
  // verdict is persisted — in `seen` for sets, in `practice` for bank
  // questions — never the typed text. A new set clears its own mode's
  // entries so last set's answers never leak into the next one.
  const [freeText, setFreeText] = useState<Record<string, FreeTextEntry>>({});
  function freeKey(mode: string, qid: number, quiz?: boolean): string {
    return `${quiz ? "quiz:" : ""}${mode}:${qid}`;
  }
  function freeEntry(mode: string, qid: number, quiz?: boolean): FreeTextEntry {
    return freeText[freeKey(mode, qid, quiz)] ?? { text: "", revealed: false, covered: {} };
  }
  function setFreeEntry(mode: string, qid: number, patch: Partial<FreeTextEntry>, quiz?: boolean) {
    const k = freeKey(mode, qid, quiz);
    // Passive pace: first non-empty written text in a timed attempt.
    if ((mode === "mock" || mode === "full" || mode === "sim") && patch.text !== undefined && patch.text.trim() !== "") {
      const q = cfg.questions.find((x) => x.id === qid);
      if (q) recordFirstAnswer(`${mode}:${qid}`, `Q${qid}`, syllabusTopicName(q));
    }
    setFreeText((f) => ({ ...f, [k]: { ...(f[k] ?? { text: "", revealed: false, covered: {} }), ...patch } }));
  }
  // Voice answer capture: append a spoken chunk to the free-text answer
  // (never wipes typed text). The textarea stays editable afterwards.
  function appendFreeText(mode: string, qid: number, chunk: string, quiz?: boolean) {
    const cur = freeEntry(mode, qid, quiz).text;
    const sep = cur && !/\s$/.test(cur) ? " " : "";
    setFreeEntry(mode, qid, { text: cur + sep + chunk }, quiz);
  }
  function clearFreeMode(prefix: string) {
    setFreeText((f) => {
      const next = { ...f };
      for (const k of Object.keys(next)) if (k.startsWith(prefix)) delete next[k];
      return next;
    });
  }
  // Self-score for a free-text item: % of key points checked, or null
  // when nothing has been scored yet (not revealed, nothing checked).
  function freeScore(mode: string, q: Question, quiz?: boolean): number | null {
    const pts = freePoints(q);
    if (pts.length === 0) return null;
    const e = freeEntry(mode, q.id, quiz);
    const covered = pts.filter((_, i) => e.covered[i]).length;
    if (covered === 0 && !e.revealed) return null;
    return freeTextScorePct(covered, pts.length);
  }
  // Attempted means the user actually answered: typed, non-empty text
  // for a free-text item. Merely revealing the model answer, or
  // checking key points without typing an answer, does not count as
  // answered — the submit bar must not move until something is written.
  function freeAttempted(mode: string, q: Question, quiz?: boolean): boolean {
    const e = freeEntry(mode, q.id, quiz);
    return e.text.trim() !== "";
  }
  function freeCorrect(mode: string, q: Question, quiz?: boolean): boolean {
    const s = freeScore(mode, q, quiz);
    return s !== null && s >= FREE_TEXT_PASS_PCT;
  }
  // Whether a free-text item has been self-scored: the model answer
  // revealed and at least one key point ticked (a revealed item with
  // nothing ticked scores 0% — scored, not unscored). Items with no key
  // points have nothing to score against, so they count as scored.
  // Unscored written answers count as 0, so a set must not be submitted
  // while any written item is still unscored.
  function freeScored(mode: string, q: Question, quiz?: boolean): boolean {
    if (freePoints(q).length === 0) return true;
    return freeScore(mode, q, quiz) !== null;
  }
  function unscoredFreeCount(qs: Question[], mode: string, quiz?: boolean): number {
    return qs.filter((q) => isFreeQ(q) && !freeScored(mode, q, quiz)).length;
  }
  // Written answers actually attempted but not yet self-scored — the
  // ones routed to post-clock scoring (Option D). A blank written
  // item scores as blank; it is never routed to scoring.
  function unscoredAttemptedCount(qs: Question[], mode: string): number {
    return qs.filter((q) => isFreeQ(q) && freeAttempted(mode, q) && !freeScored(mode, q)).length;
  }
  // Answered/total across MCQ + written + TBS parts, for the sticky
  // bar and blanks warnings (never MCQ-only).
  function answeredTotals(qs: Question[], answers: Record<string | number, number>, mode: string, tbs?: TbsTask | null): { answered: number; total: number; blanks: number } {
    let answered = scoreSet(qs, answers, mode).attempted;
    let total = qs.length;
    if (tbs) {
      total += tbs.parts.length;
      tbs.parts.forEach((part, i) => { if (answers[`tbs-${tbs.id}-${i}`] !== undefined) answered += 1; });
    }
    return { answered, total, blanks: Math.max(0, total - answered) };
  }
  // Label for a free-text item. Where the real exam is MCQ-only
  // (CFA / CISM / Databricks) it is labelled a knowledge check and never presented
  // as the exam's format; CPA / CISSP items are labelled by their real
  // constructed-response format.
  function freeLabel(): { badge: string; note: string } {
    if (exam === "cpa")
      return { badge: "Simulation-style", note: "Constructed response, as in the real exam's task-based simulations — write your answer, then check it against the model answer." };
    if (exam === "cissp")
      return { badge: "Scenario-based", note: "Constructed response, as in the real exam's scenario items — write your answer, then check it against the model answer." };
    return { badge: "Knowledge check", note: `The real ${cfg.name} exam is MCQ-only — this checks the knowledge behind the questions, not the exam format.` };
  }
  // Score a finished set that mixes MCQ and free-text. MCQ compares the
  // picked option; free-text counts as correct when the self-score
  // reaches the 60% pass mark. Also builds the seen-recording entries.
  function scoreSet(qs: Question[], answers: Record<string | number, number>, mode: string, quiz?: boolean) {
    let score = 0;
    let attempted = 0;
    const entries: { id: number; attempted: boolean; wrong: boolean }[] = [];
    for (const q of qs) {
      if (isFreeQ(q)) {
        const att = freeAttempted(mode, q, quiz);
        const correct = freeCorrect(mode, q, quiz);
        if (att) attempted += 1;
        if (correct) score += 1;
        entries.push({ id: q.id, attempted: att, wrong: att && !correct });
      } else {
        const picked = answers[q.id];
        const att = picked !== undefined;
        if (att) attempted += 1;
        if (att && picked === q.answer) score += 1;
        entries.push({ id: q.id, attempted: att, wrong: att && picked !== q.answer });
      }
    }
    return { score, attempted, entries };
  }
  // #5 — feed a finished set (drill / mixed / timed mock / full mock /
  // daily quiz) into the bank record, so dashboard coverage, readiness
  // and per-topic accuracy move when a set is completed, not only when
  // a question is answered in the open bank list. Only attempted
  // questions are recorded; a question already in the bank record has
  // its verdict updated but is not counted twice. `seen` and
  // `attemptsAnswered` are NOT touched here — the finish handlers
  // already record those — so nothing is double-counted.
  function bankOutcomePatch(
    entries: { id: number; attempted: boolean; wrong: boolean }[],
    picked: Record<string | number, number>
  ): { practice: Record<string, boolean>; practiceSelected: Record<string, number>; practiceAnswered: number; reviews: ReviewMap; missCounts: MissCounts } {
    const practice = { ...state.practice };
    const practiceSelected = { ...(state.practiceSelected ?? {}) };
    let practiceAnswered = state.practiceAnswered;
    for (const e of entries) {
      if (!e.attempted) continue;
      const key = String(e.id);
      if (practice[key] === undefined) practiceAnswered += 1;
      practice[key] = !e.wrong;
      const p = picked[e.id];
      if (p !== undefined) practiceSelected[key] = p;
    }
    // Spaced repetition (Priority 2): every set that lands here — drill,
    // mixed, timed mock, full mock, daily quiz — also moves the 1/3/7-day
    // re-test schedule. A miss schedules a review in 1 day; a right
    // answer on a scheduled question advances it; a right answer after
    // the 7-day stage graduates it off the schedule.
    const reviews = applyReviewOutcomes(state.reviews ?? {}, entries);
    // Mistake notebook (Priority 4): every wrong answer in a finished
    // set is a genuine separate attempt, so each one counts.
    const missCounts = bumpMissCounts(state.missCounts ?? {}, entries);
    return { practice, practiceSelected, practiceAnswered, reviews, missCounts };
  }
  const [drillAnswers, setDrillAnswers] = useState<Record<number, number>>({});
  const [drillDone, setDrillDone] = useState<{ score: number; total: number; pct: number } | null>(null);
  // Adaptive difficulty (Priority 7): `adaptive` holds the run of a
  // topic drill on a measured topic; null = a standard drill. The path
  // is frozen into `drillAdaptivePath` at submit for the result card.
  const [adaptive, setAdaptive] = useState<AdaptiveRun | null>(null);
  const [drillAdaptivePath, setDrillAdaptivePath] = useState<AdaptivePathSummary | null>(null);
  // Mixed set
  const [mixedQs, setMixedQs] = useState<Question[] | null>(null);
  const [mixedAnswers, setMixedAnswers] = useState<Record<number, number>>({});
  const [mixedDone, setMixedDone] = useState<MockResult | null>(null);
  // Full mock
  const [fullQs, setFullQs] = useState<Question[] | null>(null);
  const [fullAnswers, setFullAnswers] = useState<Record<string, number>>({});
  const [fullSession, setFullSession] = useState(1);
  const [fullSeconds, setFullSeconds] = useState(0);
  const [fullDone, setFullDone] = useState<MockResult | null>(null);
  const [fullSection, setFullSection] = useState("far");
  // Exam simulation (Priority 6): the full mock sat under exam
  // conditions — session timing at the real pace, no hints, no
  // answers until the clock stops, a break between CFA sessions.
  // Own state so the full mock is untouched. simSeconds is the
  // running session clock; simBreakSeconds counts the 30-minute
  // break (CFA only, null otherwise); simScoring is the
  // post-clock step where written answers are self-scored — the
  // model answer stays hidden until the clock stops, so a written
  // answer cannot be scored mid-session.
  const [simQs, setSimQs] = useState<Question[] | null>(null);
  const [simAnswers, setSimAnswers] = useState<Record<string, number>>({});
  const [simSession, setSimSession] = useState(1);
  const [simSeconds, setSimSeconds] = useState(0);
  const [simBreakSeconds, setSimBreakSeconds] = useState<number | null>(null);
  const [simScoring, setSimScoring] = useState(false);
  const [simSessionTimes, setSimSessionTimes] = useState<number[]>([]);
  const [simSessionCounts, setSimSessionCounts] = useState<number[]>([]);
  const [simDone, setSimDone] = useState<MockResult | null>(null);
  const [simReport, setSimReport] = useState<SimulationReport | null>(null);
  const [simIntro, setSimIntro] = useState(false);
  const [simReview, setSimReview] = useState(true);
  const [simSection, setSimSection] = useState("far");
  const [simSessionTotal, setSimSessionTotal] = useState(0);
  // ---- Option D tiered mock timer state ----
  const [mockTotal, setMockTotal] = useState(0);
  const [fullTotal, setFullTotal] = useState(0);
  const [mockScoring, setMockScoring] = useState(false);
  const [fullScoring, setFullScoring] = useState(false);
  const [fullBreakSeconds, setFullBreakSeconds] = useState<number | null>(null);
  const [attemptMeta, setAttemptMetaState] = useState<AttemptMeta | null>(null);
  const attemptMetaRef = useRef<AttemptMeta | null>(null);
  const [pendingAttempt, setPendingAttempt] = useState<AttemptRecord | null>(null);
  const pendingHandledRef = useRef(false);
  const [firstAnswers, setFirstAnswers] = useState<Record<string, FirstAnswer>>({});
  const firstAnswersRef = useRef<Record<string, FirstAnswer>>({});
  const [warningAnnounce, setWarningAnnounce] = useState("");
  const [confirmFinish, setConfirmFinish] = useState<{ mode: AttemptMode; blanks: number; unscored: number } | null>(null);
  function setAttempt(meta: AttemptMeta | null) {
    attemptMetaRef.current = meta;
    setAttemptMetaState(meta);
  }
  const mockPaused = attemptMeta?.mode === "timed" && attemptMeta.paused && !mockDone;
  const attemptActive = !!attemptMeta && !mockDone && !fullDone && !simDone;
  function newAttemptId(): string {
    return `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  /** Active-elapsed seconds now (pause/break excluded): banked base
   *  plus current-session elapsed derived from the deadline. */
  function activeElapsedNow(): number {
    const m = attemptMetaRef.current;
    if (!m) return 0;
    if (m.phase !== "running") return m.baseActiveSeconds;
    const remaining = m.paused ? m.pausedRemaining : m.deadlineMs ? remainingSeconds(m.deadlineMs, Date.now()) : m.totalSeconds;
    return m.baseActiveSeconds + Math.max(0, m.totalSeconds - remaining);
  }
  function recordFirstAnswer(key: string, label: string, topic: string) {
    if (!attemptMetaRef.current) return;
    if (firstAnswersRef.current[key]) return;
    const next = { ...firstAnswersRef.current, [key]: { at: activeElapsedNow(), label, topic } };
    firstAnswersRef.current = next;
    setFirstAnswers(next);
  }
  function gapsForResult(qs?: Question[] | null): AnswerGap[] {
    const entries = Object.entries(firstAnswersRef.current).map(([key, fa]) => {
      const qid = Number(key.split(":")[1]);
      const idx = qs && Number.isFinite(qid) ? qs.findIndex((q) => q.id === qid) : -1;
      return idx >= 0 ? { ...fa, label: `Q${idx + 1}` } : fa;
    });
    return longestGaps(entries, 3);
  }
  /** Two-tab guard: first finaliser writes a tombstone for the
   *  attempt id; a second tab finalising the same attempt aborts. */
  function claimFinalize(id: string): boolean {
    try {
      const raw = localStorage.getItem(ATTEMPT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { finalizedId?: string };
        if (parsed.finalizedId === id) return false;
      }
      localStorage.setItem(ATTEMPT_KEY, JSON.stringify({ version: 1, finalizedId: id }));
    } catch { /* storage unavailable — in-tab guard still applies */ }
    return true;
  }
  function blockIfAttemptActive(): boolean {
    if (attemptActive) {
      toast("A timed attempt is already running — finish it before starting another. One active attempt at a time.");
      return true;
    }
    return false;
  }
  // TBS
  const [activeTbs, setActiveTbs] = useState<TbsTask | null>(null);
  const [tbsAnswers, setTbsAnswers] = useState<Record<number, number>>({});
  const [tbsDone, setTbsDone] = useState<{ score: number; total: number; pct: number } | null>(null);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [flashTopic, setFlashTopic] = useState("all");

  // Hours log input
  const [hoursInput, setHoursInput] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<RootState>;
        // attemptsAnswered is new: existing installs keep their bank
        // answers toward the milestone instead of restarting at 0.
        const mergeExam = (id: ExamId): ExamState => {
          const saved = (parsed as Record<string, Partial<ExamState> | undefined>)[id] ?? {};
          const merged = { ...defaultExamState(id), ...saved };
          if (saved.attemptsAnswered === undefined) merged.attemptsAnswered = saved.practiceAnswered ?? 0;
          // Counters predate the bank record in old installs: floor
          // each at its provable lower bound (lib/progress-counts), so
          // a legacy deficit can no longer leave the banner below the
          // dashboard sum (Dec 4 UAT residual: 152 vs 172).
          return reconcileExamCounters(merged);
        };
        const nextRoot: RootState = {
          exam: parsed.exam ?? "cfa",
          cfa: mergeExam("cfa"),
          cpa: mergeExam("cpa"),
          cism: mergeExam("cism"),
          cissp: mergeExam("cissp"),
          databricks: mergeExam("databricks"),
        };
        setRoot(nextRoot);
        // Stored progress from a previous session: offer the choice
        // instead of silently adopting it. Nothing is wiped here — the
        // banner's "Start fresh" asks for confirmation first.
        const ids: ExamId[] = ["cfa", "cpa", "cism", "cissp", "databricks"];
        if (ids.some((id) => examHasActivity(nextRoot[id]))) setFoundPriorProgress(true);
      } else {
        const legacy = localStorage.getItem(LEGACY_KEY);
        if (legacy) {
          const old = JSON.parse(legacy) as Partial<ExamState>;
          const nextRoot: RootState = {
            ...DEFAULT_ROOT,
            cfa: reconcileExamCounters({ ...DEFAULT_ROOT.cfa, ...old, attemptsAnswered: old.attemptsAnswered ?? old.practiceAnswered ?? 0 }),
          };
          setRoot(nextRoot);
          if (examHasActivity(nextRoot.cfa)) setFoundPriorProgress(true);
        }
      }
      const t = localStorage.getItem("cfa-theme");
      if (t === "dark" || t === "light") setTheme(t);
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");
    } catch {
      /* fresh start */
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(root));
    } catch {
      /* storage full or unavailable */
    }
  }, [root, loaded]);

  // Option D: a persisted in-progress attempt from a previous
  // session (refresh / tab close / phone lock). Parsed once; corrupt
  // records are discarded with a toast, never a crash.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(ATTEMPT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<AttemptRecord> & { finalizedId?: string };
      if (parsed.finalizedId) return;
      const exams: ExamId[] = ["cfa", "cpa", "cism", "cissp", "databricks"];
      const valid =
        parsed.version === 1 && typeof parsed.id === "string" &&
        (parsed.mode === "timed" || parsed.mode === "full" || parsed.mode === "sim") &&
        !!parsed.exam && exams.includes(parsed.exam) &&
        Array.isArray(parsed.questionIds) && parsed.questionIds.length > 0 &&
        parsed.questionIds.every((n) => typeof n === "number");
      if (!valid) {
        localStorage.removeItem(ATTEMPT_KEY);
        toast("A saved in-progress mock could not be read and was discarded.");
        return;
      }
      setPendingAttempt(parsed as AttemptRecord);
    } catch {
      try { localStorage.removeItem(ATTEMPT_KEY); } catch { /* ignore */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist the single active attempt on change (debounced for
  // typing). Snapshot builder is kept in a ref so beforeunload /
  // visibility-hidden can flush synchronously.
  const attemptSnapshotRef = useRef<(() => AttemptRecord | null) | null>(null);
  attemptSnapshotRef.current = () => {
    const m = attemptMetaRef.current;
    if (!m) return null;
    const qs = m.mode === "timed" ? mockQs : m.mode === "full" ? fullQs : simQs;
    if (!qs) return null;
    const done = m.mode === "timed" ? mockDone : m.mode === "full" ? fullDone : simDone;
    if (done) return null;
    const prefix = m.mode === "timed" ? "mock:" : m.mode === "full" ? "full:" : "sim:";
    const ft: Record<string, FreeTextEntry> = {};
    for (const [k, v] of Object.entries(freeText)) if (k.startsWith(prefix)) ft[k] = v;
    const answers = m.mode === "timed" ? mockAnswers : m.mode === "full" ? fullAnswers : simAnswers;
    return {
      ...m, version: 1 as const,
      questionIds: qs.map((q) => q.id),
      answers: Object.fromEntries(Object.entries(answers).map(([k, v]) => [String(k), v])),
      freeText: ft,
      firstAnswers: firstAnswersRef.current,
    };
  };
  useEffect(() => {
    if (!attemptMeta) return;
    const t = window.setTimeout(() => {
      const snap = attemptSnapshotRef.current?.();
      if (!snap) return;
      try { localStorage.setItem(ATTEMPT_KEY, JSON.stringify(snap)); } catch { /* storage full */ }
    }, 250);
    return () => window.clearTimeout(t);
  }, [attemptMeta, mockQs, mockAnswers, fullQs, fullAnswers, simQs, simAnswers, freeText, firstAnswers, mockDone, fullDone, simDone]);
  useEffect(() => {
    const flush = () => {
      const snap = attemptSnapshotRef.current?.();
      if (snap) { try { localStorage.setItem(ATTEMPT_KEY, JSON.stringify(snap)); } catch { /* ignore */ } }
    };
    const onVis = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  // Another tab finalised this attempt: stop this tab's clocks so it
  // cannot double-log.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== ATTEMPT_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as { finalizedId?: string };
        const m = attemptMetaRef.current;
        if (parsed.finalizedId && m && parsed.finalizedId === m.id) {
          mockSubmittedRef.current = true;
          fullSubmittedRef.current = true;
          simSubmittedRef.current = true;
          setAttempt(null);
          toast("This attempt was finished in another tab — it has been logged once.");
        }
      } catch { /* ignore */ }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hydrate the bank's in-memory answer maps from the persisted per-track
  // record, so marks, disabled state and explanations render after a
  // refresh or a return to the Practice section — the maps themselves are
  // session-only and start empty. Strictly per-track: only this exam's
  // own answers are ever restored, so the cross-track leak cannot return.
  useEffect(() => {
    if (!loaded) return;
    const sel: Record<string, number> = {};
    const rev: Record<string, boolean> = {};
    for (const [qid, opt] of Object.entries(state.practiceSelected ?? {})) {
      sel[`${exam}:${qid}`] = opt;
      rev[`${exam}:${qid}`] = true;
    }
    // Answers stored before the selected option was persisted: the exact
    // option picked is unknown, but the question was answered — show the
    // correct answer and explanation rather than a blank question.
    for (const qid of Object.keys(state.practice ?? {})) {
      rev[`${exam}:${qid}`] = true;
    }
    setSelected(sel);
    setRevealed(rev);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, exam]);

  function update(patch: Partial<ExamState>) {
    setRoot((r) => {
      const cur = r[r.exam];
      const next = { ...cur, ...patch };
      // Streak days are LOCAL calendar days (lib/dates): an evening
      // session must count as today, not as tomorrow in UTC.
      const s = nextStreak(cur.streakLast, cur.streakCount, todayLocal(), yesterdayLocal());
      next.streakLast = s.streakLast;
      next.streakCount = s.streakCount;
      return { ...r, [r.exam]: next };
    });
  }

  function toast(msg: string) {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }

  // Reset ALL exams to a genuinely fresh state: every track's full
  // default (no discipline kept, no sections, no answers, no mocks), all
  // in-memory session maps cleared so the current screen updates at once,
  // and the stored keys removed (the persist effect then writes the fresh
  // root). Reset is deliberately app-wide, not per-exam: a user clearing
  // progress expects a clean start everywhere, not a stale track hiding
  // behind the picker.
  // "Start fresh" shares the reset button's two-step confirm (arm, then
  // click again within 30 seconds) — one confirm path, used by the
  // sidebar button, the header button and the found-progress banner.
  function handleStartFresh() {
    if (!resetArmed) {
      setResetArmed(true);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(() => setResetArmed(false), 30000);
      return;
    }
    resetProgress();
  }

  function resetProgress() {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setResetArmed(false);
    setFoundPriorProgress(false);
    setRoot((r) => ({
      exam: r.exam,
      cfa: defaultExamState("cfa"),
      cpa: defaultExamState("cpa"),
      cism: defaultExamState("cism"),
      cissp: defaultExamState("cissp"),
      databricks: defaultExamState("databricks"),
    }));
    setSelected({});
    setRevealed({});
    setQuizSelected({});
    setQuizRevealed({});
    setFreeText({});
    setBiteReturn(null);
    setPathStep(1);
    setPathLesson(null);
    setPathLessonFlipped(false);
    setPathReturn(null);
    setMockQs(null);
    setMockAnswers({});
    setMockSeconds(0);
    setMockDone(null);
    setMockReview(false);
    setFullReview(true);
    setDrillTopic(cfg.sections[0]?.id ?? "");
    setDrillQs(null);
    setDrillAllSeen(false);
    setDrillAnswers({});
    setDrillDone(null);
    setMixedQs(null);
    setMixedAnswers({});
    setMixedDone(null);
    setFullQs(null);
    setFullAnswers({});
    setFullSession(1);
    setFullSeconds(0);
    setFullDone(null);
    setFullSection("far");
    setSimQs(null);
    setSimAnswers({});
    setSimSession(1);
    setSimSeconds(0);
    setSimBreakSeconds(null);
    setSimScoring(false);
    setSimDone(null);
    setSimReport(null);
    setSimIntro(false);
    setMockScoring(false);
    setFullScoring(false);
    setFullBreakSeconds(null);
    setAttempt(null);
    setPendingAttempt(null);
    firstAnswersRef.current = {};
    setFirstAnswers({});
    setConfirmFinish(null);
    setWarningAnnounce("");
    setActiveTbs(null);
    setTbsAnswers({});
    setTbsDone(null);
    setCardIndex(0);
    setFlipped(false);
    setActiveTopic(null);
    setActiveBite(null);
    setBiteFlipped(false);
    setDailyQs(null);
    setDailyDone(null);
    setPracticeTopic("all");
    setHoursInput("");
    setView("dashboard");
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_KEY);
      localStorage.removeItem(ATTEMPT_KEY);
    } catch {
      /* storage unavailable */
    }
    toast("Progress reset. Fresh start — you have got this.");
  }

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-bs-theme", next);
    try {
      localStorage.setItem("cfa-theme", next);
    } catch {
      /* ignore */
    }
  }

  // External mocks — scores from mock tests taken on a provider's own
  // site. Logged here, they feed readiness the same way in-app mocks
  // do, and are always labelled External so nobody mistakes them for
  // an in-app result. The provider list is per-exam: cfg.extProviders
  // when set, else the exam's training providers. Databricks lists
  // only verified mock sellers (Udemy, Whizlabs — verified by web
  // search Dec 1, 2026; Tutorials Dojo showed no DE Professional
  // offering and is not listed; Databricks Academy sells courses,
  // not mocks).
  const [extProvider, setExtProvider] = useState("");
  const [extScore, setExtScore] = useState("");
  const [extDate, setExtDate] = useState("");
  // Per-exam mock providers for the log form (#13).
  const extProviderOptions = cfg.extProviders ?? cfg.providers.map((p) => p.name);
  const externalMocks = state.mockResults.filter((m) => m.kind === "external");

  function logExternalMock() {
    const pct = Math.round(Number(extScore));
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      toast("Enter a score between 0 and 100 to log an external mock.");
      return;
    }
    const provider = extProvider || extProviderOptions[0] || "Other";
    const date = extDate || todayLocal();
    const result: MockResult = { date, score: pct, total: 100, pct, kind: "external", provider };
    update({ mockResults: [...state.mockResults, result] });
    setExtScore("");
    setExtDate("");
    toast(`External mock logged — ${provider} ${pct}%. It now counts toward your readiness.`);
  }

  function removeExternalMock(idx: number) {
    let seen = -1;
    const next = state.mockResults.filter((m) => {
      if (m.kind !== "external") return true;
      seen += 1;
      return seen !== idx;
    });
    update({ mockResults: next });
    toast("External mock removed.");
  }

  function switchExam(next: ExamId) {
    if (next === exam) return;
    if (attemptActive) {
      toast(mockPaused ? "Resume or finish your paused timed mock before switching exam — questions stay hidden while paused." : "A timed attempt is running — finish it before switching exam. The clock keeps running.");
      return;
    }
    setResetArmed(false);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setRoot((r) => ({ ...r, exam: next }));
    setView("dashboard");
    setAreaIdx(0);
    setActiveTopic(null);
    setActiveBite(null);
    setDailyQs(null);
    setDailyDone(null);
    setPracticeTopic("all");
    setSelected({});
    setRevealed({});
    setQuizSelected({});
    setQuizRevealed({});
    setFreeText({});
    setBiteReturn(null);
    setPathStep(1);
    setPathLesson(null);
    setPathLessonFlipped(false);
    setPathReturn(null);
    setMockQs(null);
    setMockAnswers({});
    setMockDone(null);
    setMockReview(false);
    setFullReview(true);
    setDrillQs(null);
    setDrillAllSeen(false);
    setDrillAnswers({});
    setDrillDone(null);
    // The drill section selector is per-exam and section ids never overlap
    // across exams, so a stale drillTopic from the previous exam matches
    // no question in the new exam's bank and the first drill attempt
    // fails with "Not enough questions". Reset it to the new exam's
    // default section (EXAMS[next], not cfg — cfg is still the old exam).
    setDrillTopic(EXAMS[next].sections[0]?.id ?? "");
    setMixedQs(null);
    setMixedAnswers({});
    setMixedDone(null);
    setFullQs(null);
    setFullAnswers({});
    setFullDone(null);
    setFullSession(1);
    setFullBreakSeconds(null);
    setFullScoring(false);
    // Simulation state resets too (found in pace-equalisation UAT,
    // Dec 24 2026): without this the sim card carried the previous
    // track's questions/result into the new track and lost its
    // Start button.
    setSimQs(null);
    setSimAnswers({});
    setSimDone(null);
    setSimReport(null);
    setSimIntro(false);
    setSimSession(1);
    setSimBreakSeconds(null);
    setSimScoring(false);
    setSimSessionTimes([]);
    setSimSessionCounts([]);
    setActiveTbs(null);
    setTbsAnswers({});
    setTbsDone(null);
    setFlashTopic("all");
    setCardIndex(0);
    setFlipped(false);
  }

  // ---- derived progress ----
  // Sections the candidate actually takes: for CPA that is the 3 Core
  // sections plus the chosen Discipline — not all 6 guides (a candidate
  // never takes all three disciplines). Coverage is measured against
  // those, so a CPA candidate can reach 100%.
  const takenSectionIds =
    exam === "cpa"
      ? [...state.sectionOrder, ...(state.discipline ? [state.discipline] : [])]
      : cfg.sections.map((s) => s.id);
  const takenDoneCount = takenSectionIds.filter((id) => state.topicsDone[id]).length;
  const topicsDoneCount = Object.keys(state.topicsDone).length;
  const coverage = takenSectionIds.length > 0 ? takenDoneCount / takenSectionIds.length : 0;
  const hoursFrac = Math.min(state.hoursLogged / TARGET_HOURS, 1);
  const practiceCorrect = Object.values(state.practice).filter(Boolean).length;
  const practiceTotal = Object.keys(state.practice).length;
  const practiceAcc = practiceTotal > 0 ? practiceCorrect / practiceTotal : 0;
  // Readiness accuracy is damped on few answers: it counts fully only
  // after 10 bank questions, so two correct answers cannot swing the
  // score by 20 points. The displayed accuracy itself is unchanged.
  const accRamp = Math.min(practiceTotal / 10, 1);
  const accPts = practiceAcc * 20 * accRamp;
  // Mock progress comes from the one shared derivation in
  // lib/mock-progress.ts (QUALITY-BAR standing rule 6): every indicator
  // reads the same `state.mockResults` record, and attempted-ness comes
  // from the attempt count — never from whether the best score is above
  // zero, so a mock taken and scored 0% still reads as taken everywhere.
  const bestTimed = MockProgress.bestMock(state.mockResults, "timed");
  const bestMixed = MockProgress.bestMock(state.mockResults, "mixed");
  const bestFull = MockProgress.bestMock(state.mockResults, "full");
  const bestExternal = MockProgress.bestMock(state.mockResults, "external");
  const bestAnyMock = MockProgress.bestAnyMock(state.mockResults);
  const mockExamsTaken = MockProgress.mockExamsTaken(state.mockResults);
  // Pace equalisation (Dec 24 2026, packet Option D): the Full mock
  // and Exam simulation plans — presented count/mix, sessions, clock
  // — derive from the one pace source + bank counts (lib/mock-timer
  // mockPlan). Draws, toasts, cards, ladder, history and Genie all
  // read these, so copy cannot claim a pace the clock does not run.
  const bankCounts = {
    mcq: cfg.questions.filter((q) => !isFreeQ(q)).length,
    free: cfg.questions.filter(isFreeQ).length,
  };
  const sectionCounts = (section: string) => {
    const qs = cfg.questions.filter((q) => q.topic === section);
    return { mcq: qs.filter((q) => !isFreeQ(q)).length, free: qs.filter(isFreeQ).length };
  };
  const fullPlan = mockPlan(exam, "full", exam === "cpa" ? sectionCounts(fullSection) : bankCounts);
  const simPlan = mockPlan(exam, "simulation", exam === "cpa" ? sectionCounts(simSection) : bankCounts);
  const fullCopy = fullMockCopy(exam, fullPlan, exam === "cpa" ? fullPlan.presented : cfg.questions.length);
  // Found-progress banner count — derived LIVE from the same `root`
  // record as the dashboard (Dec 4 UAT fix): the old load-time
  // snapshot froze at e.g. "132 questions answered" while the user
  // kept answering, so the banner disagreed with the dashboard.
  // What it counts (lib/progress-counts): TOTAL attempts across all
  // five exams — bank, drills, mixed sets, mocks, quizzes, repeats
  // included. That is a different quantity from the dashboard's
  // distinct bank count per track, and by the counter invariant it
  // must read higher, never lower. A stored state that predates the
  // counters is healed on load by reconcileExamCounters, so the
  // banner can no longer sit a fixed 20 below the dashboard sum
  // (Dec 4 UAT residual: 152 vs 172).
  const priorExamIds: ExamId[] = ["cfa", "cpa", "cism", "cissp", "databricks"];
  const priorQuestions = totalAttemptsAnswered(priorExamIds.map((id) => root[id]));
  const priorBestMock = MockProgress.bestAnyMockAcrossTracks(priorExamIds.map((id) => root[id].mockResults));

  const readiness = Math.round(
    coverage * 40 + hoursFrac * 25 + accPts + Math.min(bestAnyMock / MOCK_BENCHMARK, 1) * 15
  );

  const verdict =
    readiness >= 80
      ? { label: "Ready", cls: "success", text: "Your preparation is in strong shape. Keep the mocks coming and polish the weak spots — you are ready to book with confidence." }
      : readiness >= 60
        ? { label: "Nearly ready", cls: "primary", text: "You are close. A few focused weeks on your weakest sections and one more mock should get you over the line." }
        : readiness >= 40
          ? { label: "Getting there", cls: "warning", text: "Real progress — now build the habit. Finish the remaining sections, keep logging hours, and take your first mock." }
          : { label: "Not yet ready", cls: "danger", text: "You are at the start of the road, and that is fine — every candidate starts here. Set your plan, pick your window, and finish your first section this week." };

  const examWindow = EXAM_WINDOWS.find((w) => w.id === state.examWindowId) ?? EXAM_WINDOWS[1];
  // Date-dependent text must render client-side only. The page is
  // prerendered at build time, so a server-baked "N days to go" goes
  // stale the next day and React throws hydration error #418 on
  // every load after the build date (the stale value was baked in
  // twice — the dashboard shows it in two places). Until `loaded`
  // flips in the mount effect, render a static placeholder
  // identical on server and client; the real count appears
  // immediately after.
  const daysToExam = exam === "cfa" && loaded ? daysUntil(examWindow.examStart) : null;

  // CPA only: the selected state board of accountancy (Washington by default).
  // CFA never reads these — the CFA track has no state rules.
  const stateBoard = exam === "cpa" ? getStateBoard(state.stateBoardId) : null;
  const creditMonths = stateBoard?.creditMonths ?? 30;

  const perTopicAcc = useMemo(() => {
    const out: Record<string, { correct: number; total: number }> = {};
    for (const q of cfg.questions) {
      const v = state.practice[String(q.id)];
      if (v === undefined) continue;
      out[q.topic] = out[q.topic] ?? { correct: 0, total: 0 };
      out[q.topic].total += 1;
      if (v) out[q.topic].correct += 1;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.practice, exam]);

  function topicReadiness(tid: string): number {
    const done = state.topicsDone[tid] ? 50 : 0;
    const acc = perTopicAcc[tid];
    const accPts = acc && acc.total > 0 ? Math.round((acc.correct / acc.total) * 50) : 0;
    return done + accPts;
  }

  const weakestTopics = useMemo(() => {
    return [...cfg.sections]
      .map((t) => ({ t, r: topicReadiness(t.id) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.topicsDone, state.practice, exam]);

  // ---- concept mastery (Priority 1) ----
  // Mastery, not completion: per-area accuracy across attempts, damped
  // until enough answers exist (5 to measure, counts fully at 10), so a
  // lucky 2/2 never reads as mastered. Derived from the bank record —
  // nothing new is stored. CPA measures the areas the candidate takes.
  const masteryByTopic = useMemo(() => {
    const out: Record<string, TopicMastery> = {};
    for (const t of cfg.sections) {
      const acc = perTopicAcc[t.id] ?? { correct: 0, total: 0 };
      out[t.id] = topicMastery(t.id, acc.correct, acc.total);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perTopicAcc, exam]);

  // Mastery snapshot taken when a drill starts, so the drill result can
  // show the movement (42% → 55%) instead of only the new number.
  const drillStartMasteryRef = useRef<{ topic: string; pct: number; total: number } | null>(null);

  // ---- coverage & area carousel (dashboard) ----
  // Areas the candidate actually takes (CPA: 3 Core + chosen Discipline).
  const areaList = takenSectionIds
    .map((id) => cfg.sections.find((s) => s.id === id))
    .filter((s): s is Topic => !!s);

  const questionsByTopic = useMemo(() => {
    const out: Record<string, number> = {};
    for (const q of cfg.questions) out[q.topic] = (out[q.topic] ?? 0) + 1;
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam]);

  const answeredByTopic = useMemo(() => {
    const out: Record<string, number> = {};
    for (const q of cfg.questions) {
      if (state.practice[String(q.id)] !== undefined) out[q.topic] = (out[q.topic] ?? 0) + 1;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.practice, exam]);

  // ---- spaced repetition (Priority 2) ----
  // Due re-tests, per-topic review status (for the "needs review" flag
  // on mastered areas), and the next scheduled review date. Derived
  // from state.reviews — nothing new is stored beyond the schedule.
  const reviewInfo = useMemo(() => {
    const reviews = state.reviews ?? {};
    const now = Date.now();
    const dueIds = dueReviewIds(reviews, now);
    const counts = reviewCounts(reviews, now);
    const topicOf = (qid: string) => cfg.questions.find((q) => String(q.id) === qid)?.topic;
    const byTopic = reviewStatusByTopic(reviews, topicOf, now);
    // Priority 3 — the P2 gap fix: the scheduled questions themselves,
    // with their due dates, so the card is not just an aggregate count.
    // Due now first, then the soonest scheduled.
    const reviewItems = Object.entries(reviews)
      .map(([qid, item]) => {
        const q = cfg.questions.find((x) => String(x.id) === qid);
        if (!q) return null;
        return {
          id: q.id,
          text: q.question,
          topicId: q.topic,
          topicName: cfg.sections.find((t) => t.id === q.topic)?.short ?? q.topic,
          stage: item.stage,
          dueAt: item.dueAt,
          failedRetest: item.failedRetest,
          due: item.dueAt <= now,
        };
      })
      .filter((x): x is NonNullable<typeof x> => !!x)
      .sort((a, b) => (a.due === b.due ? a.dueAt - b.dueAt : a.due ? -1 : 1));
    return { reviews, dueIds, counts, byTopic, topicOf, reviewItems };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.reviews, exam]);

  // ---- topic weakness analysis (Priority 3) ----
  // WHY each weak area is weak, from the records P1/P2 already keep:
  // bank verdicts, rotation history, review schedule. Only measured
  // areas below mastered count as weak — a mastered area has nothing
  // to diagnose, and an unmeasured one has nothing to diagnose with.
  const weaknessByTopic = useMemo(() => {
    const out: Record<string, TopicWeakness> = {};
    for (const t of cfg.sections) {
      const m = masteryByTopic[t.id];
      if (!m?.measured || m.pct >= MASTERY_MASTERED_PCT) continue;
      out[t.id] = analyzeTopicWeakness(
        cfg.questions.filter((q) => q.topic === t.id),
        state.practice,
        state.seen ?? {},
        state.reviews ?? {}
      );
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [masteryByTopic, state.practice, state.seen, state.reviews, exam]);

  // Weakest measured area first — the list is the diagnosis order.
  const weakTopics = useMemo(
    () =>
      areaList
        .filter((t) => weaknessByTopic[t.id])
        .sort((a, b) => (masteryByTopic[a.id]?.pct ?? 0) - (masteryByTopic[b.id]?.pct ?? 0)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [areaList, weaknessByTopic, masteryByTopic]
  );

  // ---- mistake notebook (Priority 4) ----
  // Every question answered wrong, with what was got wrong, the correct
  // answer / model answer, and why — derived from the bank record, the
  // picked options, the review schedule, the rotation history and the
  // miss counts. Nothing new is stored beyond missCounts.
  const notebookEntries: NotebookEntry[] = useMemo(
    () =>
      buildNotebook(
        cfg.questions,
        state.practice,
        state.practiceSelected ?? {},
        state.reviews ?? {},
        state.missCounts ?? {},
        state.seen ?? {}
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.practice, state.practiceSelected, state.reviews, state.missCounts, state.seen, exam]
  );
  const notebookSum = useMemo(() => notebookSummary(notebookEntries), [notebookEntries]);
  const notebookGroups = useMemo(
    () => groupNotebook(notebookEntries, notebookGroupBy),
    [notebookEntries, notebookGroupBy]
  );

  // The next session is directed at the weakest measured area. Areas
  // with too few answers do not count as weak — they count as unmeasured.
  const nextSessionRec: NextSession = useMemo(() => {
    const unanswered: Record<string, number> = {};
    for (const t of areaList) unanswered[t.id] = (questionsByTopic[t.id] ?? 0) - (answeredByTopic[t.id] ?? 0);
    // Due spaced re-tests come first (Priority 2): a due re-test is the
    // highest-value question to answer, ahead of drilling the weakest area.
    return nextSession(areaList, masteryByTopic, unanswered, reviewInfo.counts.due);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [masteryByTopic, areaList, questionsByTopic, answeredByTopic, reviewInfo]);

  const bitesByTopic = useMemo(() => {
    const out: Record<string, number> = {};
    for (const b of cfg.bites) out[b.sectionId] = (out[b.sectionId] ?? 0) + 1;
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam]);

  const bitesDoneByTopic = useMemo(() => {
    const out: Record<string, number> = {};
    for (const b of cfg.bites) {
      if (state.bitesDone[b.id]) out[b.sectionId] = (out[b.sectionId] ?? 0) + 1;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.bitesDone, exam]);

  // ---- Training paths (lib/paths.ts) — modules are the bank's own
  // sections, lessons are the bites; progress derives from the same
  // bitesDone the bites view writes, so the two can never disagree.
  const pathModules: PathModule[] = useMemo(
    () => buildModules(cfg.sections, cfg.bites, state.bitesDone),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exam, state.bitesDone]
  );
  const pathProg = useMemo(
    () => pathProgress(pathModules, state.bitesDone),
    [pathModules, state.bitesDone]
  );
  const pathFlatLessons = useMemo(
    () => pathModules.flatMap((m) => m.lessons),
    [pathModules]
  );
  const pathLessonObj = pathFlatLessons.find((b) => b.id === pathLesson) ?? null;
  const pathLessonIdx = pathLessonObj
    ? pathFlatLessons.findIndex((b) => b.id === pathLessonObj.id)
    : -1;
  const pathLessonModule =
    pathLessonObj != null
      ? pathModules.find((m) => m.lessons.some((b) => b.id === pathLessonObj.id)) ?? null
      : null;
  function goToPathLesson(idx: number) {
    if (idx < 0 || idx >= pathFlatLessons.length) return;
    setPathLesson(pathFlatLessons[idx].id);
    setPathLessonFlipped(false);
  }
  function onPathTouchStart(e: React.TouchEvent) {
    pathTouchXRef.current = e.touches[0].clientX;
  }
  function onPathTouchEnd(e: React.TouchEvent) {
    if (pathTouchXRef.current === null || !pathLessonObj) return;
    const dx = e.changedTouches[0].clientX - pathTouchXRef.current;
    pathTouchXRef.current = null;
    if (dx < -50) goToPathLesson(pathLessonIdx + 1);
    else if (dx > 50) goToPathLesson(pathLessonIdx - 1);
  }
  // Per-track progress for the Training dashboard (step 3) and the
  // step-1 track cards — read from the stored root state, one
  // derivation per track, same function as the current track.
  const allTrackProgress = useMemo(
    () =>
      (Object.keys(EXAMS) as ExamId[]).map((id) => {
        const modules = buildModules(EXAMS[id].sections, EXAMS[id].bites, root[id].bitesDone);
        return {
          id,
          name: EXAMS[id].name,
          short: EXAMS[id].short,
          tagline: EXAMS[id].tagline,
          modules,
          progress: pathProgress(modules, root[id].bitesDone),
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [root]
  );
  // Continue where you left off: the current track first, then any
  // other track with a lesson done and one still to go.
  const resumeTarget = useMemo(() => {
    const ordered = [...allTrackProgress].sort((a, b) =>
      a.id === exam ? -1 : b.id === exam ? 1 : 0
    );
    for (const t of ordered) {
      if (t.progress.done > 0 && t.progress.nextLesson) {
        return { examId: t.id, name: t.name, short: t.short, lesson: t.progress.nextLesson };
      }
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allTrackProgress, exam]);
  function openPathLesson(examId: ExamId, lessonId: string) {
    if (examId !== exam) {
      switchExam(examId);
    }
    // The view switch must NOT live inside the exam-switch branch:
    // the dashboard card opens the current track's next lesson, so
    // the branch is skipped and the user never left the dashboard
    // (Dec 5 UAT: "Continue training →" did nothing, 4 clicks).
    setView("paths");
    setPathStep(2);
    setPathLesson(lessonId);
    setPathLessonFlipped(false);
  }
  // Open a track's path: switch exam if needed, then land on its next
  // incomplete lesson (or the module list when the path is complete).
  function openTrack(examId: ExamId) {
    const t = allTrackProgress.find((x) => x.id === examId);
    if (examId !== exam) {
      switchExam(examId);
    }
    // Same rule as openPathLesson: the view switch is unconditional —
    // a caller already on the paths view is unaffected, and a caller
    // from anywhere else still lands on the path.
    setView("paths");
    setPathStep(2);
    if (t?.progress.nextLesson) {
      setPathLesson(t.progress.nextLesson.id);
      setPathLessonFlipped(false);
    } else {
      setPathLesson(null);
      setPathLessonFlipped(false);
    }
  }

  // Completion per area: 50 points for the guide, 50 for the practice
  // questions answered in that area (completion, not accuracy — that is
  // what the readiness score already measures).
  function areaCompletion(tid: string): number {
    const guide = state.topicsDone[tid] ? 50 : 0;
    const total = questionsByTopic[tid] ?? 0;
    const answered = answeredByTopic[tid] ?? 0;
    const qPts = total > 0 ? Math.round((answered / total) * 50) : 0;
    return guide + qPts;
  }

  const coveragePct =
    areaList.length > 0
      ? Math.round(areaList.reduce((sum, t) => sum + areaCompletion(t.id), 0) / areaList.length)
      : 0;

  // Carousel controls: buttons, dots, touch swipe, arrow keys.
  const touchXRef = useRef<number | null>(null);
  const nextArea = () => setAreaIdx((i) => Math.min(i + 1, Math.max(areaList.length - 1, 0)));
  const prevArea = () => setAreaIdx((i) => Math.max(i - 1, 0));
  function onAreaTouchStart(e: React.TouchEvent) {
    touchXRef.current = e.touches[0].clientX;
  }
  function onAreaTouchEnd(e: React.TouchEvent) {
    if (touchXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchXRef.current;
    touchXRef.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx < 0) nextArea();
    else prevArea();
  }
  function onAreaKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextArea();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevArea();
    }
  }

  // One-line mastery summary for a topic, used in the area card, the
  // readiness rows and the drill card — one wording everywhere, so the
  // three views can never disagree about what a topic's mastery is.
  function masterySummary(tid: string): string {
    const m = masteryByTopic[tid];
    if (!m) return "";
    return m.measured
      ? `${m.label} · ${m.pct}% (${m.correct} of ${m.total} right)`
      : `not enough data yet (${m.total} answered, ${MASTERY_MIN_ANSWERS - m.total} more to measure it)`;
  }

  function masteryBadgeClass(band: TopicMastery["band"]): string {
    return band === "mastered"
      ? "text-bg-success"
      : band === "nearly"
        ? "text-bg-primary"
        : band === "building"
          ? "text-bg-warning"
          : band === "weak"
            ? "text-bg-danger"
            : "badge-soft";
  }

  // One area card: completion + readiness, what remains, what to do next.
  function renderAreaCard(t: Topic) {
    const comp = areaCompletion(t.id);
    const r = topicReadiness(t.id);
    const totalQ = questionsByTopic[t.id] ?? 0;
    const answeredQ = answeredByTopic[t.id] ?? 0;
    const totalB = bitesByTopic[t.id] ?? 0;
    const doneB = bitesDoneByTopic[t.id] ?? 0;
    const guideDone = !!state.topicsDone[t.id];
    const passed = exam === "cpa" && !!state.sectionsPassed[t.id];
    const nextStep = passed
      ? `Passed ${state.sectionsPassed[t.id]} — move on to the next ${cfg.sectionLabel.toLowerCase()}.`
      : !guideDone
        ? "Read the guide first — it is half the readiness for this area."
        : answeredQ < totalQ
          ? `Answer the remaining ${totalQ - answeredQ} practice question${totalQ - answeredQ === 1 ? "" : "s"}.`
          : r < 80
            ? "Drill the weak spots, then take a timed mock."
            : "Strong area — keep it warm with a mixed set.";
    return (
      <div>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <h3 className="h4 mb-0">{t.name}</h3>
          <span className="badge text-bg-primary">{t.weight}</span>
          <span className="badge badge-soft">{t.questions}</span>
          <span className="badge badge-soft">{t.hours}</span>
          {passed && <span className="badge text-bg-success">Passed {state.sectionsPassed[t.id]} 🎉</span>}
        </div>
        <p className="small text-muted mt-2 mb-3">{t.weightNote}</p>
        <div className="row g-3">
          <div className="col-md-6">
            <div className="d-flex justify-content-between small">
              <span>Completion</span>
              <strong>{comp}%</strong>
            </div>
            <div className="progress progress-tall" role="progressbar" aria-valuenow={comp} aria-valuemin={0} aria-valuemax={100}>
              <div
                className={`progress-bar ${comp >= 80 ? "bg-success" : comp >= 50 ? "bg-primary" : comp > 0 ? "bg-warning" : "bg-secondary"}`}
                style={{ width: `${comp}%` }}
              />
            </div>
            <small className="text-muted">
              Guide {guideDone ? "complete ✓" : "not read yet"} · {answeredQ} of {totalQ} bank questions answered · {doneB} of {totalB} bite-size lessons done · Drill {state.drill[t.id]?.passed ? `passed ✓ (best ${state.drill[t.id].best}%)` : state.drill[t.id] ? `best ${state.drill[t.id].best}% — not passed yet` : "not attempted"}
            </small>
          </div>
          <div className="col-md-6">
            <div className="d-flex justify-content-between small">
              <span>Readiness</span>
              <strong>{r}%</strong>
            </div>
            <div className="progress progress-tall" role="progressbar" aria-valuenow={r} aria-valuemin={0} aria-valuemax={100}>
              <div
                className={`progress-bar ${r >= 80 ? "bg-success" : r >= 50 ? "bg-primary" : r > 0 ? "bg-warning" : "bg-secondary"}`}
                style={{ width: `${r}%` }}
              />
            </div>
            <small className="text-muted">
              50 points for the guide, 50 for practice accuracy on this {cfg.sectionLabel.toLowerCase()}.
            </small>
            <small className="text-muted d-block mt-1">
              Mastery: {masterySummary(t.id)}
            </small>
          </div>
        </div>
        <div className="alert alert-info mt-3 mb-3 py-2">
          <strong>Next:</strong> {nextStep}
        </div>
        <div className="d-flex flex-wrap gap-2 no-print">
          <button className="btn btn-primary btn-sm" onClick={() => { setActiveTopic(t.id); setView("guides"); }}>
            Open guide →
          </button>
          <button className="btn btn-outline-primary btn-sm" onClick={() => { startDrillFor(t.id); setView("practice"); }}>
            Start {t.short} drill (5 questions) →
          </button>
          <button className="btn btn-outline-primary btn-sm" onClick={() => setView("bites")}>
            Bite-size lessons →
          </button>
        </div>
      </div>
    );
  }

  // Official syllabus topic for a question: the exam's own topic list
  // (CFA Institute curriculum topics, AICPA Blueprint areas, ISACA/ISC2
  // domains). Audit Nov 29, 2026: every bank question maps to one —
  // 0 unmapped (CFA 150, CPA 90, CISM 60, CISSP 120 — 10 MCQ + 5
  // free-text per section).
  function syllabusTopicName(q: Question): string {
    return cfg.sections.find((s) => s.id === q.topic)?.name ?? q.topicName;
  }

  // ---- ladder ----
  const drillPassedCount = Object.values(state.drill).filter((d) => d.passed).length;
  // Written items still waiting for a self-score in the running drill /
  // mixed set. The submit buttons stay disabled while any is unscored —
  // an unscored written answer counts as 0, so the set must not go in
  // before the user has scored their written work.
  const drillUnscored = drillQs ? unscoredFreeCount(drillQs, "drill") : 0;
  const mixedUnscored = mixedQs ? unscoredFreeCount(mixedQs, "mixed") : 0;
  // Full mock presents CFA 50 (25/session), others whole bank/section.
  // Option D: unscored written answers route to post-clock scoring
  // on any finish (manual or expiry) instead of disabling submit.
  const fullPresentedQs = fullQs ? (exam === "cfa" ? fullQs.slice(0, CFA_FULL_MOCK_SIZE) : fullQs) : null;
  const fullSessionQs = exam === "cfa" && fullQs ? fullQs.slice((fullSession - 1) * 25, fullSession * 25) : fullPresentedQs;
  // Drills passed on the sections the candidate actually takes (for CPA:
  // 3 Core + the chosen Discipline, not all 6 guides) — the ladder and
  // sidebar count taken sections everywhere, so this must match.
  const drillPassedTakenCount = takenSectionIds.filter((id) => state.drill[id]?.passed).length;
  const mixedPassed = bestMixed >= MOCK_BENCHMARK;
  const timedPassed = bestTimed >= MOCK_BENCHMARK;
  const fullPassed = bestFull >= MOCK_BENCHMARK;
  const ladderUnlocked = {
    drill: true,
    mixed: drillPassedCount >= 1,
    timed: mixedPassed,
    full: timedPassed,
  };


  // CPA credit clock — length comes from the selected state board
  // (Washington: 36 months; most other states: 30).
  const creditDaysLeft = useMemo(() => {
    if (exam !== "cpa" || !state.firstPassDate) return null;
    const start = new Date(state.firstPassDate + "T00:00:00");
    const end = new Date(start);
    end.setMonth(end.getMonth() + creditMonths);
    return { days: daysUntil(localDateStr(end)), end: fmtDate(end), months: creditMonths };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, state.firstPassDate, creditMonths]);

  // ---- Option D wall-clock timers ----
  // One tick recomputes remaining from the stored deadline, so
  // backgrounding / phone lock / timer throttling cannot stretch
  // the clock: on return the real elapsed time is already deducted.
  // visibilitychange forces an immediate recompute + expiry check.
  function updateMeta(patch: Partial<AttemptMeta>) {
    const m = attemptMetaRef.current;
    if (!m) return;
    setAttempt({ ...m, ...patch });
  }
  function beginAttempt(meta: AttemptMeta) {
    firstAnswersRef.current = {};
    setFirstAnswers({});
    setWarningAnnounce("");
    setConfirmFinish(null);
    setAttempt(meta);
  }
  function makeMeta(mode: AttemptMode, totalSeconds: number, section = ""): AttemptMeta {
    const now = Date.now();
    return {
      id: newAttemptId(), exam, mode, section, session: 1, phase: "running",
      // Strict modes started now run the equalised pace (v2); Timed
      // practice is not a full result and carries no stamp.
      paceVersion: mode === "timed" ? undefined : 2,
      totalSeconds, deadlineMs: deadlineFrom(now, totalSeconds),
      breakDeadlineMs: null, session2DeadlineMs: null,
      paused: false, pausedEver: false, pausedRemaining: totalSeconds,
      baseActiveSeconds: 0, announced: [], autoSubmitted: false, expiryDate: null,
      sessionTimes: [], sessionCounts: [],
    };
  }
  function blanksNow(mode: AttemptMode): number {
    if (mode === "timed") return mockQs ? answeredTotals(mockQs, mockAnswers, "mock").blanks : 0;
    if (mode === "full") {
      const tbs = exam === "cpa" ? cfg.tbs.find((t) => t.section === fullSection) : null;
      return fullSessionQs ? answeredTotals(fullSessionQs, fullAnswers, "full", exam === "cfa" ? null : tbs).blanks : 0;
    }
    return simSessionQs ? answeredTotals(simSessionQs, simAnswers, "sim", exam === "cpa" ? simTbs : null).blanks : 0;
  }
  const tickRef = useRef<() => void>(() => {});
  tickRef.current = () => {
    const m = attemptMetaRef.current;
    if (!m) return;
    const now = Date.now();
    if (m.phase === "break") {
      if (!m.breakDeadlineMs) return;
      const rem = remainingSeconds(m.breakDeadlineMs, now);
      if (m.mode === "full") setFullBreakSeconds(rem); else setSimBreakSeconds(rem);
      if (rem <= 0) {
        if (m.mode === "full") startFullSession2(false); else startSimSession2(false);
      }
      return;
    }
    if (m.phase !== "running") return;
    if (m.paused) { setMockSeconds(m.pausedRemaining); return; }
    if (!m.deadlineMs) return;
    const rem = remainingSeconds(m.deadlineMs, now);
    if (m.mode === "timed") setMockSeconds(rem);
    else if (m.mode === "full") setFullSeconds(rem);
    else setSimSeconds(rem);
    if (rem <= 0) {
      const date = expiryLocalDate(m.deadlineMs);
      if (m.mode === "timed") finishMock({ auto: true, date });
      else if (m.mode === "full") finishFullSession({ auto: true, date });
      else endSimSession({ auto: true, date });
      return;
    }
    const warn = currentWarning(m.totalSeconds, rem, m.announced, m.mode === "timed");
    if (warn !== null) {
      const blanks = blanksNow(m.mode);
      updateMeta({ announced: [...m.announced, warn] });
      setWarningAnnounce(`${warningLabel(warn)} — ${blanks} question${blanks === 1 ? "" : "s"} still blank. Auto-submit at 0:00.`);
    }
  };
  useEffect(() => {
    const id = window.setInterval(() => tickRef.current(), 250);
    const onVis = () => { if (document.visibilityState === "visible") tickRef.current(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  // While paused, any view change bounces back to Practice.
  useEffect(() => {
    if (mockPaused && view !== "practice") setView("practice");
  }, [mockPaused, view]);

  // Manual finish: confirmation always in Full/Simulation, and in
  // Timed when blanks/unscored remain (mis-tap protection).
  function requestFinish(mode: AttemptMode) {
    const blanks = blanksNow(mode);
    const unscored =
      mode === "timed" ? (mockQs ? unscoredAttemptedCount(mockQs, "mock") : 0)
      : mode === "full" ? (fullSessionQs ? unscoredAttemptedCount(fullSessionQs, "full") : 0)
      : (simSessionQs ? unscoredAttemptedCount(simSessionQs, "sim") : 0);
    if (mode !== "timed" || blanks > 0 || unscored > 0) {
      setConfirmFinish({ mode, blanks, unscored });
      return;
    }
    doFinish(mode);
  }
  function doFinish(mode: AttemptMode) {
    setConfirmFinish(null);
    if (mode === "timed") finishMock({});
    else if (mode === "full") finishFullSession({});
    else endSimSession({});
  }
  // Pause — Timed practice mock only. Questions hide, view/exam
  // switching and Genie are blocked while paused (see guards).
  function pauseMock() {
    const m = attemptMetaRef.current;
    if (!m || m.mode !== "timed" || m.paused || m.phase !== "running" || !m.deadlineMs) return;
    const rem = remainingSeconds(m.deadlineMs, Date.now());
    updateMeta({ paused: true, pausedEver: true, pausedRemaining: rem, deadlineMs: null, baseActiveSeconds: 0 });
    setMockSeconds(rem);
    toast("Timed mock paused — questions are hidden. A paused result counts as taken, but only an unpaused pass unlocks Rung 4 or counts toward readiness.");
  }
  function resumeMock() {
    const m = attemptMetaRef.current;
    if (!m || m.mode !== "timed" || !m.paused) return;
    updateMeta({ paused: false, deadlineMs: deadlineFrom(Date.now(), m.pausedRemaining), baseActiveSeconds: 0 });
    toast("Timed mock resumed — clock running.");
  }

  function startMock() {
    if (blockIfAttemptActive()) return;
    // Rotation + mix follows the exam's real format (MOCK_MIX).
    // Duration is the exam's real pace (lib/mock-timer): CFA/CPA/
    // CISSP 30:00, CISM 32:00, Databricks 40:00.
    const mix = MOCK_MIX[exam];
    const { picked: qs, allSeen } = pickMixed(cfg.questions, mix.mcq, mix.free, state.seen ?? {}, state.practice, isFreeQ, mix.free > 0);
    const total = timedMockSeconds(exam, qs.length);
    clearFreeMode("mock:");
    setMockQs(qs);
    setMockAnswers({});
    setMockTotal(total);
    setMockSeconds(total);
    setMockDone(null);
    setMockReview(false);
    setMockScoring(false);
    mockSubmittedRef.current = false;
    beginAttempt(makeMeta("timed", total));
    toast(
      allSeen
        ? `Mock started — ${qs.length} questions, ${fmtClock(total)}, ${TIMED_PACE_SECONDS[exam]} seconds each. You have seen the whole bank, so this reviews your weakest first. Pause is allowed for practice; a paused pass does not unlock Rung 4.`
        : `Mock started — ${qs.length} questions, ${fmtClock(total)}, ${TIMED_PACE_SECONDS[exam]} seconds each. Good luck. Pause is allowed for practice; a paused pass does not unlock Rung 4.`
    );
  }

  function finishMock(opts: { auto?: boolean; date?: string; scored?: boolean }) {
    if (!mockQs || mockDone) return;
    const m = attemptMetaRef.current;
    if (m?.mode !== "timed") return;
    if (mockScoring && !opts.scored) return;
    // Post-clock scoring: unscored written answers are scored after
    // the clock stops (model answer hidden until then), never
    // silently zeroed — manual finish and expiry alike.
    if (!opts.scored && unscoredAttemptedCount(mockQs, "mock") > 0) {
      updateMeta({
        phase: "scoring", deadlineMs: null, paused: false,
        baseActiveSeconds: Math.min(mockTotal, activeElapsedNow()),
        autoSubmitted: !!opts.auto || m.autoSubmitted,
        expiryDate: opts.date ?? m.expiryDate,
      });
      setMockScoring(true);
      toast("The clock has stopped — score your written answers against the model answers, then finalize.");
      return;
    }
    if (mockSubmittedRef.current) return;
    if (!claimFinalize(m.id)) { mockSubmittedRef.current = true; setAttempt(null); return; }
    mockSubmittedRef.current = true;
    const { score, attempted, entries } = scoreSet(mockQs, mockAnswers, "mock");
    const pct = Math.round((score / mockQs.length) * 100);
    const auto = !!opts.auto || m.autoSubmitted;
    const result: MockResult = {
      date: opts.date ?? m.expiryDate ?? todayLocal(), score, total: mockQs.length, pct, kind: "timed",
      timeUsedSeconds: Math.min(mockTotal, m.phase === "scoring" ? m.baseActiveSeconds : activeElapsedNow()),
      paused: m.pausedEver || undefined,
      autoSubmitted: auto || undefined,
      slowestGaps: gapsForResult(mockQs),
    };
    update({ mockResults: [...state.mockResults, result], attemptsAnswered: state.attemptsAnswered + attempted, seen: recordSeenMixed(state.seen ?? {}, entries), ...bankOutcomePatch(entries, mockAnswers) });
    setMockDone(result);
    setMockReview(true);
    setMockScoring(false);
    setAttempt(null);
    toast(`${auto ? "Time expired — mock auto-submitted" : "Mock finished"}: ${score}/${mockQs.length} (${pct}%).${m.pausedEver ? " Paused attempt — counts as taken; only an unpaused pass unlocks Rung 4 or counts toward readiness." : ""} ${pct >= MOCK_BENCHMARK ? `At or above the ${cfg.benchmarkName} — well done.` : `Below the ${cfg.benchmarkName} — review the wrong answers below.`}`);
  }

  // ---- drill (rung 1) ----
  function startDrillFor(topic: string) {
    if (mockPaused) { toast("Resume or finish your paused timed mock first — pause is a break, not study time."); return; }
    const pool = cfg.questions.filter((q) => q.topic === topic);
    if (pool.length < 5) {
      toast("Not enough questions for this section yet.");
      return;
    }
    clearFreeMode("drill:");
    setDrillMode("topic");
    setDrillTopic(topic);
    // Snapshot mastery before the drill, so the result can show the
    // movement (42% → 55%) instead of only the new number.
    const m0 = masteryByTopic[topic];
    drillStartMasteryRef.current = m0 ? { topic, pct: m0.pct, total: m0.total } : null;
    setDrillAdaptivePath(null);
    // Priority 7 — adaptive drill, gated on measured mastery (P1): a
    // topic with fewer than 5 answers has no mastery reading, so its
    // drill measures first as a standard drill. A measured topic adapts
    // — one question at a time, stepping up after two right in a row
    // and down after a miss.
    if (m0?.measured) {
      const start = startLevel(m0.pct);
      const first = pickAdaptiveQuestion(pool, start, state.seen ?? {}, state.practice, new Set());
      if (first) {
        setAdaptive({ startLevel: start, level: start, streak: 0, steps: [] });
        setDrillQs([first]);
        setDrillAllSeen(false);
        setDrillAnswers({});
        setDrillDone(null);
        drillSubmittedRef.current = false;
        toast(
          `Adaptive drill started — starts at ${ADAPTIVE_LEVEL_LABELS[start]} from your ${m0.pct}% mastery in ${cfg.sections.find((t) => t.id === topic)?.name}. Two right in a row steps up, a miss steps down.`
        );
        return;
      }
    }
    setAdaptive(null);
    // Rotation + mix: 3 MCQ + 2 free-text, unseen first, then wrong,
    // then least-recently seen within each type — never the same first
    // 5 in the same order again.
    const { picked: qs, allSeen } = pickMixed(pool, DRILL_MIX.mcq, DRILL_MIX.free, state.seen ?? {}, state.practice, isFreeQ);
    setDrillQs(qs);
    setDrillAllSeen(allSeen);
    setDrillAnswers({});
    setDrillDone(null);
    drillSubmittedRef.current = false;
    toast(
      allSeen
        ? "All questions in this section seen — reviewing weakest first."
        : `Drill started — 5 questions on ${cfg.sections.find((t) => t.id === topic)?.name}. Pass at ${DRILL_PASS}% to unlock the mixed set.`
    );
  }

  // Priority 7 — move the adaptive drill to the next question: score
  // the current one, step the level, and draw the next question at the
  // new level. Answers lock as you go — like a real adaptive exam,
  // you cannot go back to a question once you have moved on.
  function nextAdaptiveQuestion() {
    if (!adaptive || !drillQs || drillQs.length === 0) return;
    const current = drillQs[drillQs.length - 1];
    const correct = isFreeQ(current) ? freeCorrect("drill", current) : drillAnswers[current.id] === current.answer;
    const steps: AdaptiveStep[] = [...adaptive.steps, { questionId: current.id, level: adaptive.level, correct }];
    const stepped = stepLevel(adaptive.level, adaptive.streak, correct);
    const pool = cfg.questions.filter((q) => q.topic === drillTopic);
    const presented = new Set(drillQs.map((q) => String(q.id)));
    const next = pickAdaptiveQuestion(pool, stepped.level, state.seen ?? {}, state.practice, presented);
    if (!next) return; // Pool exhausted — the submit button is the way out.
    setAdaptive({ ...adaptive, level: stepped.level, streak: stepped.streak, steps });
    setDrillQs([...drillQs, next]);
  }

  // Whether the current adaptive question is answered (and, for a
  // written one, self-scored) — the Next button waits for this.
  function adaptiveCurrentAnswered(): boolean {
    if (!drillQs || drillQs.length === 0) return false;
    const current = drillQs[drillQs.length - 1];
    if (isFreeQ(current)) return freeAttempted("drill", current) && freeScored("drill", current);
    return drillAnswers[current.id] !== undefined;
  }

  // The step the current answer would take — the live feedback in an
  // adaptive drill. The level change is the feedback, as in a real
  // adaptive exam: stepping up means the answer was right.
  function adaptiveStepPreview(): string | null {
    if (!adaptive || !drillQs || drillQs.length === 0 || !adaptiveCurrentAnswered()) return null;
    // The final question ends the drill on Submit — there is no next
    // level to step to, so no preview.
    if (drillQs.length >= ADAPTIVE_DRILL_SIZE) return null;
    const current = drillQs[drillQs.length - 1];
    const correct = isFreeQ(current) ? freeCorrect("drill", current) : drillAnswers[current.id] === current.answer;
    const stepped = stepLevel(adaptive.level, adaptive.streak, correct);
    if (correct && stepped.moved === "up") return `Right ✓ — two in a row, stepping up to ${ADAPTIVE_LEVEL_LABELS[stepped.level]}.`;
    if (correct && stepped.level === "hard") return "Right ✓ — holding at Hard, the top level.";
    if (correct) return `Right ✓ — one more right in a row steps up to ${ADAPTIVE_LEVEL_LABELS[stepped.level === "easy" ? "medium" : "hard"]}.`;
    if (stepped.moved === "down") return `Missed — stepping down to ${ADAPTIVE_LEVEL_LABELS[stepped.level]}.`;
    return "Missed — already at Easy, the starting level. Get two right to step up.";
  }

  function startDrill() {
    if (drillMode === "review") startReviewDrill();
    else if (drillMode === "weakness") startWeaknessDrill(drillTopic);
    else if (drillMode === "notebook") startNotebookDrill((drillQs ?? []).map((q) => q.id));
    else startDrillFor(drillTopic);
  }

  // ---- Priority 4 — notebook drill: the questions missed in the
  // mistake notebook, most persistent miss first. One question for
  // "Review this" on a single entry, up to 5 for a group. Same shape
  // as the weakness drill — a filtered pool, so it writes no
  // per-section drill record and cannot unlock the mixed set; the bank
  // record and the review schedule still move through bankOutcomePatch
  // below. Answering one right here is a spaced re-test, so it moves
  // to its next review date exactly like the review drill.
  function startNotebookDrill(ids: number[]) {
    const pool = ids
      .map((id) => cfg.questions.find((q) => q.id === id))
      .filter((q): q is Question => !!q)
      .slice(0, 5);
    if (pool.length === 0) {
      toast("Nothing missed yet — answer a few questions first and the mistakes will show up here.");
      return;
    }
    clearFreeMode("drill:");
    setAdaptive(null);
    setDrillAdaptivePath(null);
    setDrillMode("notebook");
    setDrillTopic(pool[0].topic);
    drillStartMasteryRef.current = null;
    setDrillQs(pool);
    setDrillAllSeen(false);
    setDrillAnswers({});
    setDrillDone(null);
    drillSubmittedRef.current = false;
    toast(
      pool.length === 1
        ? "Notebook drill started — 1 question you missed. Answer it right and it moves to its next review date."
        : `Notebook drill started — ${pool.length} questions you missed, most persistent first. Answer them right and they move to their next review dates.`
    );
  }

  // "Drill this topic" from a notebook entry: the weakness drill when
  // the topic is weak (it draws from the same missed questions), the
  // plain topic drill otherwise.
  function startNotebookTopicDrill(topic: string) {
    if (weaknessByTopic[topic]?.missed.length) startWeaknessDrill(topic);
    else startDrillFor(topic);
  }

  // ---- Priority 3 — weakness drill: the questions missed in one weak
  // area, weakest (most persistent miss) first. Same shape as the
  // review drill — a filtered pool, so it writes no per-section drill
  // record and cannot unlock the mixed set; the bank record and the
  // review schedule still move through bankOutcomePatch below.
  function startWeaknessDrill(topic: string) {
    const weak = weaknessByTopic[topic];
    if (!weak || weak.missed.length === 0) {
      toast("Nothing missed in this area yet — answer a few questions first and the weak spots will show up here.");
      return;
    }
    const pool = weak.missed
      .slice(0, 5)
      .map((m) => cfg.questions.find((q) => q.id === m.id))
      .filter((q): q is Question => !!q);
    if (pool.length === 0) {
      toast("Nothing missed in this area yet — answer a few questions first and the weak spots will show up here.");
      return;
    }
    clearFreeMode("drill:");
    setAdaptive(null);
    setDrillAdaptivePath(null);
    setDrillMode("weakness");
    setDrillTopic(topic);
    // Snapshot mastery before the drill, so the result can show the
    // movement (42% → 83%) instead of only the new number.
    const m0 = masteryByTopic[topic];
    drillStartMasteryRef.current = m0 ? { topic, pct: m0.pct, total: m0.total } : null;
    setDrillQs(pool);
    setDrillAllSeen(false);
    setDrillAnswers({});
    setDrillDone(null);
    drillSubmittedRef.current = false;
    toast(
      `Weakness drill started — ${pool.length} question${pool.length === 1 ? "" : "s"} you missed in ${cfg.sections.find((t) => t.id === topic)?.name}, weakest first.`
    );
  }

  // ---- spaced-repetition review drill (Priority 2) ----
  // Draws only from the questions due for re-test, weakest measured
  // area first, then longest-overdue. Same 3 MCQ + 2 free-text mix as a
  // topic drill — but a short pool comes up short honestly instead of
  // substituting fresh questions, so a 2-question review drill is 2
  // questions, not 2 reviews padded with 3 new ones.
  function startReviewDrill() {
    const dueIds = orderDueReviews(
      reviewInfo.dueIds,
      reviewInfo.reviews,
      reviewInfo.topicOf,
      (tid) => (masteryByTopic[tid]?.measured ? masteryByTopic[tid].pct : null)
    );
    if (dueIds.length === 0) {
      toast("Nothing due for review right now — missed questions come back tomorrow.");
      return;
    }
    const pool = dueIds
      .map((id) => cfg.questions.find((q) => String(q.id) === id))
      .filter((q): q is Question => !!q);
    const { picked: qs } = pickMixed(pool, DRILL_MIX.mcq, DRILL_MIX.free, state.seen ?? {}, state.practice, isFreeQ, false);
    clearFreeMode("drill:");
    setAdaptive(null);
    setDrillAdaptivePath(null);
    setDrillMode("review");
    drillStartMasteryRef.current = null;
    setDrillQs(qs);
    setDrillAllSeen(false);
    setDrillAnswers({});
    setDrillDone(null);
    drillSubmittedRef.current = false;
    toast(
      `Review drill started — ${qs.length} question${qs.length === 1 ? "" : "s"} due for spaced re-test. Answer ${qs.length === 1 ? "it" : "them"} right and ${qs.length === 1 ? "it moves" : "they move"} to the next review date.`
    );
  }

  function finishDrill() {
    if (!drillQs) return;
    if (drillSubmittedRef.current) return;
    drillSubmittedRef.current = true;
    // Priority 7 — freeze the adaptive path for the result card: the
    // final question's step is recorded here, since the drill ends on
    // Submit rather than on a Next click. A non-adaptive drill clears
    // any path left over from an earlier adaptive drill.
    if (adaptive) {
      const last = drillQs[drillQs.length - 1];
      const correct = isFreeQ(last) ? freeCorrect("drill", last) : drillAnswers[last.id] === last.answer;
      setDrillAdaptivePath(summarizeAdaptivePath(adaptive.startLevel, [...adaptive.steps, { questionId: last.id, level: adaptive.level, correct }]));
    } else {
      setDrillAdaptivePath(null);
    }
    const { score, attempted, entries } = scoreSet(drillQs, drillAnswers, "drill");
    const pct = Math.round((score / drillQs.length) * 100);
    // A review drill spans sections, so it writes no per-section drill
    // record and cannot unlock the mixed set — the bank record and the
    // review schedule still move through bankOutcomePatch below.
    const drillPatch: Partial<ExamState> =
      drillMode === "topic"
        ? (() => {
            const prev = state.drill[drillTopic];
            const best = Math.max(prev?.best ?? 0, pct);
            return { drill: { ...state.drill, [drillTopic]: { best, passed: (prev?.passed ?? false) || pct >= DRILL_PASS } } };
          })()
        : {};
    update({
      ...drillPatch,
      attemptsAnswered: state.attemptsAnswered + attempted,
      seen: recordSeenMixed(state.seen ?? {}, entries),
      ...bankOutcomePatch(entries, drillAnswers),
    });
    setDrillDone({ score, total: drillQs.length, pct });
    toast(
      drillMode === "review"
        ? `Review drill: ${score}/${drillQs.length} (${pct}%) — right answers move to their next review date; any you missed come back tomorrow.`
        : drillMode === "weakness"
          ? `Weakness drill: ${score}/${drillQs.length} (${pct}%) — right answers move to their next review date; any you missed stay on the weak list.`
          : drillMode === "notebook"
            ? `Notebook drill: ${score}/${drillQs.length} (${pct}%) — right answers move to their next review date; any you missed stay in the notebook.`
            : pct >= DRILL_PASS
              ? `Drill passed — ${score}/${drillQs.length} (${pct}%). The mixed set is unlocked.`
              : `Drill: ${score}/${drillQs.length} (${pct}%). You need ${DRILL_PASS}% to pass — review the explanations and try again.`
    );
  }

  // ---- mixed set (rung 2) ----
  function startMixed() {
    if (mockPaused) { toast("Resume or finish your paused timed mock first — pause is a break, not study time."); return; }
    // Same 3:2 mix as drills, scaled to 20 questions.
    const { picked: qs, allSeen } = pickMixed(cfg.questions, MIXED_MIX.mcq, MIXED_MIX.free, state.seen ?? {}, state.practice, isFreeQ);
    clearFreeMode("mixed:");
    setMixedQs(qs);
    setMixedAnswers({});
    setMixedDone(null);
    mixedSubmittedRef.current = false;
    toast(
      allSeen
        ? "Mixed set started — 20 questions across all sections, untimed. You have seen the whole bank, so this reviews your weakest first."
        : "Mixed set started — 20 questions across all sections, untimed. Take your time."
    );
  }

  function finishMixed() {
    if (!mixedQs) return;
    if (mixedSubmittedRef.current) return;
    mixedSubmittedRef.current = true;
    const { score, attempted, entries } = scoreSet(mixedQs, mixedAnswers, "mixed");
    const pct = Math.round((score / mixedQs.length) * 100);
    const result: MockResult = { date: todayLocal(), score, total: mixedQs.length, pct, kind: "mixed" };
    update({ mockResults: [...state.mockResults, result], attemptsAnswered: state.attemptsAnswered + attempted, seen: recordSeenMixed(state.seen ?? {}, entries), ...bankOutcomePatch(entries, mixedAnswers) });
    setMixedDone(result);
    toast(pct >= MOCK_BENCHMARK ? `Mixed set: ${score}/${mixedQs.length} (${pct}%) — at or above the ${cfg.benchmarkName}. The timed mock is unlocked.` : `Mixed set: ${score}/${mixedQs.length} (${pct}%). Review the wrong answers, then try again.`);
  }

  // ---- full mock (rung 4) ----
  // Pace-equalised (Dec 24 2026): the plan (lib/mock-timer mockPlan)
  // sets presented count/mix and clock at the real per-question
  // pace, same as the Exam simulation. CFA presents 2 sessions x 25
  // drawn from its bank; CPA the whole section + TBS in the fixed
  // 4-hour sitting; CISM/CISSP the whole bank; Databricks 60
  // presented (43 MCQ + 17 written) rotating unseen-first through
  // the 162 bank. Rotation: unseen first, then wrong, then
  // least-recently seen.
  function startFull() {
    if (blockIfAttemptActive()) return;
    clearFreeMode("full:");
    setFullScoring(false);
    setFullBreakSeconds(null);
    const plan = fullPlan;
    let qs: Question[];
    if (exam === "cfa") {
      qs = pickFresh(cfg.questions, plan.presented, state.seen ?? {}, state.practice).picked;
    } else if (exam === "cpa") {
      const sectionQs = cfg.questions.filter((q) => q.topic === fullSection);
      qs = pickFresh(sectionQs, sectionQs.length, state.seen ?? {}, state.practice).picked;
    } else if (plan.capped) {
      qs = pickMixed(cfg.questions, plan.presentedMcq ?? 0, plan.presentedFree ?? 0, state.seen ?? {}, state.practice, isFreeQ, false).picked;
    } else {
      qs = pickFresh(cfg.questions, cfg.questions.length, state.seen ?? {}, state.practice).picked;
    }
    setFullQs(qs); setFullAnswers({}); setFullSession(1);
    setFullTotal(plan.sessionSeconds); setFullSeconds(plan.sessionSeconds);
    setFullDone(null); setFullReview(true); fullSubmittedRef.current = false;
    beginAttempt(makeMeta("full", plan.sessionSeconds, exam === "cpa" ? fullSection : ""));
    toast(
      exam === "cfa"
        ? `Full mock started — Session 1 of 2 (${plan.questionsPerSession} questions, ${fmtClock(plan.sessionSeconds)}), then a real 30-minute break. No pause; refresh resumes against the clock.`
        : exam === "cpa"
          ? `Full mock started — ${cfg.sections.find((t) => t.id === fullSection)?.short} section: ${qs.length} questions plus the simulation task, ${fmtClock(plan.sessionSeconds)} on the clock. No pause; refresh resumes against the clock.`
          : plan.capped
            ? `Full mock started — ${qs.length} questions presented (${plan.presentedMcq} MCQ + ${plan.presentedFree} written, rotating through the ${cfg.questions.length}-question bank), ${fmtClock(plan.sessionSeconds)} on the clock at ${plan.paceSeconds} seconds a question. No pause; refresh resumes against the clock.`
            : `Full mock started — all ${qs.length} questions from this app's bank, ${fmtClock(plan.sessionSeconds)} on the clock at ${plan.paceSeconds} seconds a question. No pause; refresh resumes against the clock.`
    );
  }

  // CFA Session 1 clock stopped (manual or expiry): break and
  // Session 2 deadlines cascade from the stop point, so scoring
  // time or time away cannot manufacture extra break.
  function advanceFullAfterSession1() {
    const m = attemptMetaRef.current;
    if (!m || m.mode !== "full") return;
    const now = Date.now();
    setFullScoring(false);
    if (m.session2DeadlineMs && now >= m.session2DeadlineMs) {
      // Session 2 expired while away/scoring — auto-submit it blank.
      updateMeta({ phase: "running", session: 2, autoSubmitted: true, expiryDate: expiryLocalDate(m.session2DeadlineMs), baseActiveSeconds: m.baseActiveSeconds + 25 * 90, deadlineMs: m.session2DeadlineMs });
      setFullSession(2);
      finalizeFull({ auto: true, date: expiryLocalDate(m.session2DeadlineMs), timeUsedOverride: m.baseActiveSeconds + 25 * 90 });
      return;
    }
    if (m.breakDeadlineMs && now < m.breakDeadlineMs) {
      updateMeta({ phase: "break", session: 1 });
      setFullBreakSeconds(remainingSeconds(m.breakDeadlineMs, now));
      toast("Session 1 done — the 30-minute break starts now. Session 2 begins when it ends, or sooner if you end the break early.");
      return;
    }
    startFullSession2(false);
  }

  function startFullSession2(early: boolean) {
    const m = attemptMetaRef.current;
    if (!m || m.mode !== "full") return;
    const total = 25 * 90;
    const deadline = early || !m.session2DeadlineMs ? deadlineFrom(Date.now(), total) : m.session2DeadlineMs;
    setFullBreakSeconds(null);
    setFullSession(2);
    setFullTotal(total);
    setFullSeconds(remainingSeconds(deadline, Date.now()));
    updateMeta({ phase: "running", session: 2, totalSeconds: total, deadlineMs: deadline, announced: [] });
    setWarningAnnounce("");
    toast("Session 2 begins — 25 questions, 37:30. Session 1 is closed; you cannot go back.");
  }

  function finishFullSession(opts: { auto?: boolean; date?: string; scored?: boolean }) {
    if (!fullQs || fullDone) return;
    const m = attemptMetaRef.current;
    if (m?.mode !== "full" || m.phase === "break") return;
    if (fullScoring && !opts.scored) return;
    const sessionQs = exam === "cfa" ? fullQs.slice((fullSession - 1) * 25, fullSession * 25) : fullQs;
    if (exam === "cfa" && fullSession === 1 && !opts.scored) {
      const stopMs = opts.auto && m.deadlineMs ? m.deadlineMs : Date.now();
      const { breakDeadlineMs, session2DeadlineMs } = cascadeDeadlines(stopMs, 1800, 25 * 90);
      const used = Math.min(25 * 90, activeElapsedNow());
      updateMeta({
        breakDeadlineMs, session2DeadlineMs, baseActiveSeconds: used,
        autoSubmitted: !!opts.auto || m.autoSubmitted, expiryDate: opts.date ?? m.expiryDate,
        phase: unscoredAttemptedCount(sessionQs, "full") > 0 ? "scoring" : m.phase,
        deadlineMs: unscoredAttemptedCount(sessionQs, "full") > 0 ? null : m.deadlineMs,
      });
      if (unscoredAttemptedCount(sessionQs, "full") > 0) {
        setFullScoring(true);
        toast("Session 1 clock stopped — score your written answers, then the break begins. Scoring time does not extend the break.");
        return;
      }
      // advance reads meta from ref — updateMeta already set it.
      advanceFullAfterSession1();
      return;
    }
    if (!opts.scored && unscoredAttemptedCount(sessionQs, "full") > 0) {
      updateMeta({
        phase: "scoring", deadlineMs: null,
        baseActiveSeconds: Math.min(m.baseActiveSeconds + m.totalSeconds, activeElapsedNow()),
        autoSubmitted: !!opts.auto || m.autoSubmitted, expiryDate: opts.date ?? m.expiryDate,
      });
      setFullScoring(true);
      toast("The clock has stopped — score your written answers against the model answers, then finalize.");
      return;
    }
    finalizeFull(opts);
  }

  function finalizeFull(opts: { auto?: boolean; date?: string; timeUsedOverride?: number }) {
    if (!fullQs || fullDone) return;
    const m = attemptMetaRef.current;
    if (m?.mode !== "full") return;
    if (fullSubmittedRef.current) return;
    if (!claimFinalize(m.id)) { fullSubmittedRef.current = true; setAttempt(null); return; }
    fullSubmittedRef.current = true;
    const presentedQs = exam === "cfa" ? fullQs.slice(0, CFA_FULL_MOCK_SIZE) : fullQs;
    const fullScore = scoreSet(presentedQs, fullAnswers, "full");
    let score = fullScore.score;
    let attempted = fullScore.attempted;
    let total = presentedQs.length;
    if (exam === "cpa") {
      const tbs = cfg.tbs.find((t) => t.section === fullSection);
      total = presentedQs.length + (tbs ? tbs.parts.length : 0);
      if (tbs) tbs.parts.forEach((part, i) => {
        if (fullAnswers[`tbs-${tbs.id}-${i}`] !== undefined) attempted += 1;
        if (fullAnswers[`tbs-${tbs.id}-${i}`] === part.answer) score += 1;
      });
    }
    const pct = Math.round((score / total) * 100);
    const auto = !!opts.auto || m.autoSubmitted;
    const cap = exam === "cfa" ? 2 * 25 * 90 : m.totalSeconds;
    const result: MockResult = {
      date: opts.date ?? m.expiryDate ?? todayLocal(), score, total, pct, kind: "full",
      timeUsedSeconds: Math.min(cap, opts.timeUsedOverride ?? (m.phase === "scoring" ? m.baseActiveSeconds : activeElapsedNow())),
      autoSubmitted: auto || undefined,
      slowestGaps: gapsForResult(presentedQs),
      // Stamped at start: an in-flight pre-equalisation attempt
      // finishing now records as legacy, not v2.
      paceVersion: m.paceVersion,
    };
    update({ mockResults: [...state.mockResults, result], attemptsAnswered: state.attemptsAnswered + attempted, seen: recordSeenMixed(state.seen ?? {}, fullScore.entries), ...bankOutcomePatch(fullScore.entries, fullAnswers) });
    setFullDone(result);
    setFullReview(true);
    setFullScoring(false);
    setFullBreakSeconds(null);
    setAttempt(null);
    toast(`${auto ? "Time expired — full mock auto-submitted" : "Full mock finished"}: ${score}/${total} (${pct}%) — ${pct >= MOCK_BENCHMARK ? `at or above the ${cfg.benchmarkName}. Exam-day ready.` : `below the ${cfg.benchmarkName} — review every wrong answer.`}`);
  }

  // ---- exam simulation (Priority 6) ----
  // The questions presented in the running simulation, and the slice
  // for the current session (CFA: 25 per session).
  const simPresentedQs = simQs ? (exam === "cfa" ? simQs.slice(0, SIMULATION_CFA_SESSION_SIZE * 2) : simQs) : null;
  const simSessionQs = exam === "cfa" && simQs ? simQs.slice((simSession - 1) * SIMULATION_CFA_SESSION_SIZE, simSession * SIMULATION_CFA_SESSION_SIZE) : simPresentedQs;
  const simSessionFreeQs = simSessionQs ? simSessionQs.filter(isFreeQ) : [];
  const simSessionUnscored = simSessionFreeQs.length > 0 ? unscoredFreeCount(simSessionFreeQs, "sim") : 0;
  const simTbs = exam === "cpa" ? cfg.tbs.find((t) => t.section === simSection) : undefined;
  const simAllowedPerQuestion = exam === "cpa"
    ? Math.round(SIMULATION_CPA_SESSION_SECONDS / Math.max(1, (simPresentedQs?.length ?? 0) + (simTbs ? simTbs.parts.length : 0)))
    : SIMULATION_PACE_SECONDS[exam];
  // Questions the simulation presents — the honesty line states the
  // real exam's count next to it, never pretending the bank is the
  // exam. (CPA counts the whole section: MCQs plus written items.)
  // Presented count/clock from the simulation plan (pace-equalised
  // Dec 24 2026): Databricks presents the real 60 MCQs in 2:00:00,
  // capped from its 117-MCQ bank and rotating unseen-first.
  const simMcqCount = simPlan.presented;
  const simDetail = exam === "cfa"
    ? `Two ${simPlan.questionsPerSession}-question sessions at the real ${simPlan.paceSeconds}-second pace, with a 30-minute break between them — as on exam day.`
    : exam === "cpa"
      ? "One 4-hour sitting: the section's questions plus the task-based simulation, as on exam day — the same sitting as the Full mock, with the exam-style report."
      : `One sitting at the real per-question pace — ${simMcqCount} MCQs in ${fmtClock(simPlan.sessionSeconds)}, no hints, no answers until the clock stops.`;
  const simHonesty = exam === "cfa"
    ? `The real exam is 180 questions — this simulation presents ${simMcqCount} MCQs from the app's bank, at the same ${simPlan.paceSeconds}-second pace. The Prometric centre, ID check, tutorial and survey are not part of this simulation.`
    : exam === "cism"
      ? `The real exam is 150 questions in 4 hours — this simulation presents the app's ${simMcqCount} MCQs at the same ${simPlan.paceSeconds}-second pace.`
      : exam === "cissp"
        ? `The real exam is a 100–150-item adaptive sitting of up to 3 hours — this simulation presents the app's ${simMcqCount} MCQs at a ${simPlan.paceSeconds}-second guide pace; the adaptive format is not replicated.`
        : exam === "databricks"
          ? `The real exam is 60 scored MCQs in 120 minutes — this simulation presents ${simMcqCount} MCQs in ${fmtClock(simPlan.sessionSeconds)} at the same ${simPlan.paceSeconds}-second pace, rotating unseen-first through the app's ${bankCounts.mcq}-MCQ bank across attempts.`
          : `The real section is 4 hours of MCQs plus task-based simulations — this simulation runs the app's ${simMcqCount} section questions plus its simulation task in one 4-hour sitting.`;

  function startSimulation() {
    if (blockIfAttemptActive()) return;
    clearFreeMode("sim:");
    let qs: Question[];
    if (exam === "cpa") {
      const sectionQs = cfg.questions.filter((q) => q.topic === simSection);
      qs = pickFresh(sectionQs, sectionQs.length, state.seen ?? {}, state.practice).picked;
    } else {
      // MCQ-only predictor at the plan's presented count (Databricks
      // capped at the real 60; CFA 50 over two sessions).
      qs = pickMixed(cfg.questions, simPlan.presented, 0, state.seen ?? {}, state.practice, isFreeQ, false).picked;
    }
    const sessionSeconds = simPlan.sessionSeconds;
    setSimQs(qs);
    setSimAnswers({});
    setSimSession(1);
    setSimSeconds(sessionSeconds);
    setSimSessionTotal(sessionSeconds);
    setSimSessionTimes([]);
    setSimSessionCounts([]);
    setSimBreakSeconds(null);
    setSimScoring(false);
    setSimDone(null);
    setSimReport(null);
    setSimIntro(false);
    setSimReview(true);
    simSubmittedRef.current = false;
    beginAttempt(makeMeta("sim", sessionSeconds, exam === "cpa" ? simSection : ""));
    toast(
      exam === "cfa"
        ? `Simulation started — Session 1 of 2 (${simPlan.questionsPerSession} MCQs, ${fmtClock(sessionSeconds)}). No hints, no answers until the clock stops, no pausing. Refresh resumes against the clock.`
        : exam === "cpa"
          ? `Simulation started — ${qs.length} questions plus the simulation task, ${fmtClock(sessionSeconds)} on the clock. No hints, no answers until the clock stops, no pausing. Refresh resumes against the clock.`
          : `Simulation started — ${qs.length} MCQs, ${fmtClock(sessionSeconds)} on the clock. No hints, no answers until the clock stops, no pausing. Refresh resumes against the clock.`
    );
  }

  // Ends the running session — Finish button or clock expiry.
  // Written answers are scored post-clock; CFA break/Session 2
  // deadlines cascade from the stop point.
  function endSimSession(opts: { auto?: boolean; date?: string } = {}) {
    if (!simQs || simDone || simScoring || simBreakSeconds !== null) return;
    const m = attemptMetaRef.current;
    if (m?.mode !== "sim" || m.phase !== "running") return;
    const used = Math.min(m.totalSeconds, Math.max(0, activeElapsedNow() - m.baseActiveSeconds));
    let answered = scoreSet(simSessionQs ?? [], simAnswers, "sim").attempted;
    if (exam === "cpa" && simTbs) {
      simTbs.parts.forEach((part, i) => {
        if (simAnswers[`tbs-${simTbs.id}-${i}`] !== undefined) answered += 1;
      });
    }
    const times = [...m.sessionTimes, used];
    const counts = [...m.sessionCounts, answered];
    setSimSessionTimes(times);
    setSimSessionCounts(counts);
    const patch: Partial<AttemptMeta> = {
      sessionTimes: times, sessionCounts: counts,
      baseActiveSeconds: m.baseActiveSeconds + used,
      autoSubmitted: !!opts.auto || m.autoSubmitted,
      expiryDate: opts.date ?? m.expiryDate,
    };
    if (exam === "cfa" && simSession === 1) {
      const stopMs = opts.auto && m.deadlineMs ? m.deadlineMs : Date.now();
      const casc = cascadeDeadlines(stopMs, simulationBreakSeconds("cfa") ?? 1800, simulationSessionSeconds("cfa", SIMULATION_CFA_SESSION_SIZE));
      patch.breakDeadlineMs = casc.breakDeadlineMs;
      patch.session2DeadlineMs = casc.session2DeadlineMs;
    }
    const unscored = simSessionQs ? unscoredAttemptedCount(simSessionQs, "sim") : 0;
    if (unscored > 0) {
      updateMeta({ ...patch, phase: "scoring", deadlineMs: null });
      setSimScoring(true);
      toast("The clock has stopped — this session is closed. Score your written answers against the model answers, then continue.");
    } else {
      updateMeta(patch);
      advanceAfterSimSession(times, counts);
    }
  }

  function advanceAfterSimSession(times: number[], counts: number[]) {
    const m = attemptMetaRef.current;
    if (!m || m.mode !== "sim") return;
    setSimScoring(false);
    if (exam === "cfa" && simSession === 1) {
      const now = Date.now();
      if (m.session2DeadlineMs && now >= m.session2DeadlineMs) {
        const s2Total = simulationSessionSeconds("cfa", SIMULATION_CFA_SESSION_SIZE);
        updateMeta({ phase: "running", session: 2, autoSubmitted: true, expiryDate: expiryLocalDate(m.session2DeadlineMs) });
        setSimSession(2);
        finalizeSimulation([...times, s2Total], [...counts, 0], { auto: true, date: expiryLocalDate(m.session2DeadlineMs) });
        return;
      }
      if (m.breakDeadlineMs && now < m.breakDeadlineMs) {
        updateMeta({ phase: "break", session: 1 });
        setSimBreakSeconds(remainingSeconds(m.breakDeadlineMs, now));
        toast("Session 1 done — the 30-minute break starts now. Session 2 begins when it ends, or sooner if you end the break early.");
        return;
      }
      startSimSession2(false);
    } else {
      finalizeSimulation(times, counts);
    }
  }

  function startSimSession2(early: boolean) {
    const m = attemptMetaRef.current;
    if (!m || m.mode !== "sim") return;
    const sessionSeconds = simulationSessionSeconds("cfa", SIMULATION_CFA_SESSION_SIZE);
    const deadline = early || !m.session2DeadlineMs ? deadlineFrom(Date.now(), sessionSeconds) : m.session2DeadlineMs;
    setSimBreakSeconds(null);
    setSimSession(2);
    setSimSeconds(remainingSeconds(deadline, Date.now()));
    setSimSessionTotal(sessionSeconds);
    updateMeta({ phase: "running", session: 2, totalSeconds: sessionSeconds, deadlineMs: deadline, announced: [] });
    setWarningAnnounce("");
    toast("Session 2 begins — 25 MCQs, 37:30. Session 1 is closed; you cannot go back.");
  }

  function finalizeSimulation(times: number[], counts: number[], opts: { auto?: boolean; date?: string } = {}) {
    if (!simQs || simSubmittedRef.current) return;
    const m = attemptMetaRef.current;
    if (m?.mode !== "sim") return;
    if (!claimFinalize(m.id)) { simSubmittedRef.current = true; setAttempt(null); return; }
    simSubmittedRef.current = true;
    const presentedQs = exam === "cfa" ? simQs.slice(0, SIMULATION_CFA_SESSION_SIZE * 2) : simQs;
    const simScore = scoreSet(presentedQs, simAnswers, "sim");
    let score = simScore.score;
    let attempted = simScore.attempted;
    let total = presentedQs.length;
    if (exam === "cpa" && simTbs) {
      total = presentedQs.length + simTbs.parts.length;
      simTbs.parts.forEach((part, i) => {
        if (simAnswers[`tbs-${simTbs.id}-${i}`] !== undefined) attempted += 1;
        if (simAnswers[`tbs-${simTbs.id}-${i}`] === part.answer) score += 1;
      });
    }
    const pct = Math.round((score / total) * 100);
    const auto = !!opts.auto || m.autoSubmitted;
    const result: MockResult = {
      date: opts.date ?? m.expiryDate ?? todayLocal(), score, total, pct, kind: "full", simulation: true,
      timeUsedSeconds: times.reduce((a, b) => a + b, 0),
      autoSubmitted: auto || undefined,
      slowestGaps: gapsForResult(presentedQs),
      paceVersion: m.paceVersion,
    };
    const outcomes: SimulationTopicOutcome[] = presentedQs.map((q) => ({
      topicId: q.topic,
      topicName: syllabusTopicName(q),
      correct: isFreeQ(q) ? freeCorrect("sim", q) : simAnswers[q.id] === q.answer,
    }));
    const weakTopics = simulationWeakTopics(outcomes);
    const sessionInputs = times.map((used, i) => ({
      index: i + 1,
      questions: exam === "cfa" ? SIMULATION_CFA_SESSION_SIZE : exam === "cpa" ? presentedQs.length + (simTbs ? simTbs.parts.length : 0) : presentedQs.length,
      answered: counts[i] ?? 0,
      timeUsedSeconds: used,
      allowedSecondsPerQuestion: simAllowedPerQuestion,
    }));
    const report = buildSimulationReport({
      score, total, pct,
      benchmark: MOCK_BENCHMARK,
      benchmarkName: cfg.benchmarkName,
      sessions: sessionInputs,
      weakTopics,
      unanswered: total - attempted,
    });
    update({ mockResults: [...state.mockResults, result], attemptsAnswered: state.attemptsAnswered + attempted, seen: recordSeenMixed(state.seen ?? {}, simScore.entries), ...bankOutcomePatch(simScore.entries, simAnswers) });
    setSimDone(result);
    setSimReport(report);
    setSimReview(true);
    setSimScoring(false);
    setSimBreakSeconds(null);
    setAttempt(null);
    toast(auto ? `Time expired — simulation auto-submitted. ${report.verdictLine}` : report.verdictLine);
  }

  // ---- restore a persisted attempt (refresh / return) ----
  function restoreAttempt(rec: AttemptRecord) {
    const bank = EXAMS[rec.exam].questions;
    const qs = rec.questionIds.map((id) => bank.find((q) => q.id === id));
    if (qs.some((q) => !q)) {
      try { localStorage.removeItem(ATTEMPT_KEY); } catch { /* ignore */ }
      setPendingAttempt(null);
      toast("A saved in-progress mock no longer matches the question bank and was discarded.");
      return;
    }
    const questions = qs as Question[];
    if (rec.exam !== exam) setRoot((r) => ({ ...r, exam: rec.exam }));
    setView("practice");
    setPendingAttempt(null);
    pendingHandledRef.current = true;
    setFreeText((f) => ({ ...f, ...rec.freeText }));
    firstAnswersRef.current = rec.firstAnswers ?? {};
    setFirstAnswers(firstAnswersRef.current);
    setWarningAnnounce("");
    setConfirmFinish(null);
    const meta: AttemptMeta = {
      id: rec.id, exam: rec.exam, mode: rec.mode, section: rec.section ?? "",
      session: rec.session ?? 1, phase: rec.phase ?? "running",
      totalSeconds: rec.totalSeconds, deadlineMs: rec.deadlineMs ?? null,
      breakDeadlineMs: rec.breakDeadlineMs ?? null, session2DeadlineMs: rec.session2DeadlineMs ?? null,
      paused: !!rec.paused, pausedEver: !!rec.pausedEver, pausedRemaining: rec.pausedRemaining ?? rec.totalSeconds,
      baseActiveSeconds: rec.baseActiveSeconds ?? 0, announced: rec.announced ?? [],
      autoSubmitted: !!rec.autoSubmitted, expiryDate: rec.expiryDate ?? null,
      sessionTimes: rec.sessionTimes ?? [], sessionCounts: rec.sessionCounts ?? [],
      paceVersion: rec.paceVersion,
    };
    setAttempt(meta);
    const now = Date.now();
    const rem = meta.paused ? meta.pausedRemaining : meta.deadlineMs ? remainingSeconds(meta.deadlineMs, now) : meta.totalSeconds;
    if (rec.mode === "timed") {
      mockSubmittedRef.current = false;
      setMockQs(questions);
      setMockAnswers(Object.fromEntries(Object.entries(rec.answers).map(([k, v]) => [Number(k), v])));
      setMockTotal(meta.totalSeconds); setMockSeconds(rem);
      setMockDone(null); setMockScoring(meta.phase === "scoring");
    } else if (rec.mode === "full") {
      fullSubmittedRef.current = false;
      setFullQs(questions); setFullAnswers(rec.answers);
      setFullSession(meta.session); if (meta.section) setFullSection(meta.section);
      setFullTotal(meta.totalSeconds); setFullSeconds(rem);
      setFullDone(null); setFullScoring(meta.phase === "scoring");
      setFullBreakSeconds(meta.phase === "break" && meta.breakDeadlineMs ? remainingSeconds(meta.breakDeadlineMs, now) : null);
    } else {
      simSubmittedRef.current = false;
      setSimQs(questions); setSimAnswers(rec.answers);
      setSimSession(meta.session); if (meta.section) setSimSection(meta.section);
      setSimSessionTotal(meta.totalSeconds); setSimSeconds(rem);
      setSimSessionTimes(meta.sessionTimes); setSimSessionCounts(meta.sessionCounts);
      setSimDone(null); setSimReport(null); setSimIntro(false);
      setSimScoring(meta.phase === "scoring");
      setSimBreakSeconds(meta.phase === "break" && meta.breakDeadlineMs ? remainingSeconds(meta.breakDeadlineMs, now) : null);
    }
    toast(
      meta.paused ? "Paused timed mock restored — questions stay hidden until you resume."
      : meta.phase === "scoring" ? "Attempt restored — the clock has stopped; finish scoring your written answers."
      : meta.phase === "break" ? "Attempt restored — you are on the break; Session 2 starts when it ends."
      : rem <= 0 ? "Your mock clock expired while you were away — auto-submitting now."
      : `Attempt resumed — ${fmtClock(rem)} left on the clock. Time away counted.`
    );
  }
  function discardPendingAttempt() {
    try { localStorage.removeItem(ATTEMPT_KEY); } catch { /* ignore */ }
    setPendingAttempt(null);
    toast("Saved timed mock discarded.");
  }
  // Full/Simulation auto-resume (no discard choice); Timed offers
  // resume-or-discard in the banner. Never adopted silently over
  // the found-progress choice.
  useEffect(() => {
    if (!loaded || foundPriorProgress || !pendingAttempt || attemptMeta) return;
    if (pendingAttempt.mode !== "timed" && pendingAttempt.exam === exam) {
      restoreAttempt(pendingAttempt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, foundPriorProgress, pendingAttempt, exam, attemptMeta]);

  // ---- study plan ----
  const plan = useMemo(() => {
    if (exam === "cpa") {
      const order = [...state.sectionOrder];
      if (state.discipline) order.push(state.discipline);
      const hpw = state.hoursPerWeek;
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const rows: { n: number; from: Date; to: Date; focus: string; type: "study" | "review" | "mock" }[] = [];
      let week = 0;
      let dayOffset = 0;
      for (const sid of order) {
        const s = cfg.sections.find((x) => x.id === sid);
        if (!s) continue;
        const sectionWeeks = Math.max(2, Math.ceil((CPA_SECTION_HOURS_MID[sid] ?? 90) / hpw));
        for (let w = 1; w <= sectionWeeks; w++) {
          week += 1;
          const from = new Date(addCalendarDays(start.getTime(), dayOffset));
          const to = new Date(addCalendarDays(start.getTime(), dayOffset + 6));
          dayOffset += 7;
          let focus: string;
          let type: "study" | "review" | "mock" = "study";
          if (w === sectionWeeks) {
            type = "mock";
            focus = `${s.short} full mock (4 hours) + review of wrong answers`;
          } else if (week % 5 === 0) {
            type = "review";
            focus = `Spaced review — revisit ${s.short} so far + flashcards`;
          } else {
            focus = `${s.short}: ${s.name} — guide, bites, and practice questions`;
          }
          rows.push({ n: week, from, to, focus, type });
        }
      }
      const totalHours = rows.length * hpw;
      return { weeks: rows.length, totalHours, rows, totalDays: rows.length * 7 };
    }
    if (exam === "cism" || exam === "cissp" || exam === "databricks") {
      // 12-week plan, weeks shared out by section weight (largest remainder,
      // so the weeks always add up to exactly 12).
      const hpw = state.hoursPerWeek;
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const weights = cfg.sections.map((s) => parseFloat(s.weight) || 0);
      const totalW = weights.reduce((a, b) => a + b, 0) || 100;
      const raw = weights.map((w) => (12 * w) / totalW);
      const base = raw.map((r) => Math.max(1, Math.floor(r)));
      let remaining = 12 - base.reduce((a, b) => a + b, 0);
      const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac);
      let oi = 0;
      while (remaining > 0 && oi < order.length) { base[order[oi].i] += 1; remaining -= 1; oi += 1; }
      while (remaining < 0) {
        const last = base.map((b, i) => ({ i, b })).filter((x) => x.b > 1).sort((a, b) => b.b - a.b)[0];
        if (!last) break;
        base[last.i] -= 1;
        remaining += 1;
      }
      const rows: { n: number; from: Date; to: Date; focus: string; type: "study" | "review" | "mock" }[] = [];
      let week = 0;
      let dayOffset = 0;
      cfg.sections.forEach((s, si) => {
        const sectionWeeks = base[si];
        for (let w = 1; w <= sectionWeeks; w++) {
          week += 1;
          const from = new Date(addCalendarDays(start.getTime(), dayOffset));
          const to = new Date(addCalendarDays(start.getTime(), dayOffset + 6));
          dayOffset += 7;
          let focus: string;
          let type: "study" | "review" | "mock" = "study";
          if (week === 12) {
            type = "mock";
            focus = `Full mock (${fullCopy.detail}) + review of wrong answers`;
          } else if (w === sectionWeeks) {
            type = "review";
            focus = `${s.short} drill + review — 5-question drills until each passes ${DRILL_PASS}%`;
          } else if (week % 5 === 0) {
            type = "review";
            focus = `Spaced review — revisit ${s.short} so far + flashcards`;
          } else {
            focus = `${s.short}: ${s.name} — guide, bites, and practice questions`;
          }
          rows.push({ n: week, from, to, focus, type });
        }
      });
      const totalHours = rows.length * hpw;
      return { weeks: rows.length, totalHours, rows, totalDays: rows.length * 7 };
    }
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(examWindow.examStart + "T00:00:00");
    const totalDays = Math.max(1, calendarDaysBetween(start.getTime(), end.getTime()));
    const weeks = Math.max(1, Math.ceil(totalDays / 7));
    const hpw = state.hoursPerWeek;
    const totalHours = weeks * hpw;
    const sumMid = 102.5;
    const topicHours = cfg.sections.map((t) => ({ t, hours: (totalHours * (CFA_MIDW[t.id] ?? 10)) / sumMid }));
    let cum = 0;
    const bounds = topicHours.map((th) => {
      const from = cum;
      cum += th.hours;
      return { t: th.t, from, to: cum };
    });
    const rows: { n: number; from: Date; to: Date; focus: string; type: "study" | "review" | "mock" }[] = [];
    for (let w = 1; w <= weeks; w++) {
      const from = new Date(addCalendarDays(start.getTime(), (w - 1) * 7));
      const to = new Date(Math.min(end.getTime(), addCalendarDays(start.getTime(), w * 7 - 1)));
      const hFrom = (w - 1) * hpw;
      const hTo = w * hpw;
      let focus: string;
      let type: "study" | "review" | "mock" = "study";
      if (w === weeks) {
        type = "mock";
        focus = "Final mock exam + light review of your weakest topics";
      } else if (w === Math.max(2, Math.round(weeks * 0.7))) {
        type = "mock";
        focus = "First timed mock exam (20 questions) + review of wrong answers";
      } else if (w % 5 === 0) {
        type = "review";
        focus = "Spaced review — revisit all topics covered so far + flashcards";
      } else {
        const covered = bounds.filter((b) => b.to > hFrom && b.from < hTo).map((b) => b.t.short);
        focus = covered.length ? covered.join(" + ") : "Study block";
      }
      rows.push({ n: w, from, to, focus, type });
    }
    return { weeks, totalHours, rows, totalDays };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, examWindow, state.hoursPerWeek, state.sectionOrder, state.discipline, fullCopy.detail]);

  // ---- personalized study schedule + readiness forecast (Priority 5) ----
  // Built from the learner's actual state — exam date, measured
  // mastery, due spaced reviews, notebook mistakes — telling them
  // what to study on which day, weakest topics and due reviews
  // first, and projecting where readiness is heading at the pace
  // they are actually going. Derived only; nothing new is stored.
  const scheduleTargetMs =
    exam === "cfa"
      ? new Date(examWindow.examStart + "T00:00:00").getTime()
      : planTargetMs(Date.now(), plan.totalDays);
  const studySchedule: StudySchedule = useMemo(() => {
    const mistakesByTopic: Record<string, number> = {};
    for (const b of notebookSum.byTopic) mistakesByTopic[b.topic] = b.count;
    return buildStudySchedule({
      topics: areaList.map((t) => {
        const m = masteryByTopic[t.id];
        const wk = weaknessByTopic[t.id];
        return {
          id: t.id,
          name: t.name,
          short: t.short,
          masteryPct: m.pct,
          accuracy: m.accuracy,
          total: m.total,
          measured: m.measured,
          mistakes: mistakesByTopic[t.id] ?? 0,
          unanswered: (questionsByTopic[t.id] ?? 0) - (answeredByTopic[t.id] ?? 0),
          trend: wk?.trend?.direction ?? null,
        };
      }),
      dueReviews: reviewInfo.reviewItems.map((i) => ({ topicId: i.topicId, dueAt: i.dueAt })),
      examStartMs: scheduleTargetMs,
      now: Date.now(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [masteryByTopic, weaknessByTopic, notebookSum, reviewInfo, areaList, exam, scheduleTargetMs]);

  // Observed daily pace from dated attempts (drills, mocks, mixed sets,
  // daily quiz). Bank-list answers carry no date, so a learner with
  // only bank answers has no measurable pace — the forecast says so
  // instead of guessing.
  const paceInfo = useMemo(() => {
    const lasts = Object.values(state.seen ?? {})
      .map((s) => s.last)
      .filter((n) => n > 0);
    if (lasts.length === 0) return { answersPerDay: null as number | null, activeDays: null as number | null };
    const earliest = Math.min(...lasts);
    const activeDays = Math.max(1, Math.ceil((Date.now() - earliest) / DAY_MS));
    return { answersPerDay: state.attemptsAnswered / activeDays, activeDays };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.seen, state.attemptsAnswered, exam]);

  const readinessForecast: ReadinessForecast = useMemo(
    () =>
      forecastReadiness({
        now: Date.now(),
        examStartMs: scheduleTargetMs,
        currentReadiness: readiness,
        parts: {
          coverage: Math.round(coverage * 40),
          hours: Math.round(hoursFrac * 25),
          accuracy: Math.round(accPts),
          mock: Math.round(Math.min(bestAnyMock / MOCK_BENCHMARK, 1) * 15),
        },
        totalAnswers: practiceTotal,
        correctAnswers: practiceCorrect,
        answersPerDay: paceInfo.answersPerDay,
        activeDays: paceInfo.activeDays,
        hoursPerWeek: state.hoursPerWeek,
        targetHours: TARGET_HOURS,
        hoursLogged: state.hoursLogged,
        topics: areaList.map((t) => {
          const m = masteryByTopic[t.id];
          const wk = weaknessByTopic[t.id];
          return {
            id: t.id,
            name: t.name,
            short: t.short,
            masteryPct: m.pct,
            accuracy: m.accuracy,
            total: m.total,
            measured: m.measured,
            trend: wk?.trend?.direction ?? null,
            share: studySchedule.topicShares[t.id] ?? 0,
          };
        }),
        mockDayMs: studySchedule.mockDayMs,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [readiness, coverage, hoursFrac, accPts, bestAnyMock, practiceTotal, practiceCorrect, paceInfo, state.hoursPerWeek, state.hoursLogged, masteryByTopic, weaknessByTopic, studySchedule, exam, scheduleTargetMs]
  );

  // One headline for the forecast, used on the dashboard and in the
  // Readiness view — the verdict, the date, and the blocked areas
  // together, so the score never hides a topic with no ready date.
  const forecastHeadline =
    readiness >= FORECAST_READY_SCORE
      ? `Ready now — ${readiness}/100. The plan keeps it warm to the exam.`
      : readinessForecast.verdict === "on-track" && readinessForecast.readyByMs !== null
        ? `On track — at your pace, readiness reaches 80 by ${fmtDate(new Date(readinessForecast.readyByMs))}.`
        : readinessForecast.verdict === "behind"
          ? `Behind pace — projected ${readinessForecast.projectedAtExam}/100 by the exam, short of the 80 ready line.`
          : "Not enough activity yet to forecast — answer 10 questions in drills, mocks or the daily quiz and the pace (and the date) will appear.";
  const forecastBlockedLine =
    readinessForecast.blockedTopics.length > 0
      ? `${readinessForecast.blockedTopics.join(", ")} ${readinessForecast.blockedTopics.length === 1 ? "has" : "have"} no ready date — accuracy there must rise above 80% first.`
      : "";

  // ---- flashcards due ----
  const flashDeck = useMemo(() => {
    const now = Date.now();
    return cfg.flashcards.filter((c) => flashTopic === "all" || c.topic === flashTopic).map((c) => {
      const s = state.flash[String(c.id)];
      return { c, due: !s || s.due <= now, reviews: s?.reviews ?? 0 };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flashTopic, state.flash, exam]);

  const dueCards = flashDeck.filter((d) => d.due);
  const currentCard = dueCards.length ? dueCards[Math.min(cardIndex, dueCards.length - 1)] : null;

  function gradeCard(grade: "Again" | "Hard" | "Good" | "Easy") {
    if (!currentCard) return;
    const days: Record<string, number> = { Again: 0.007, Hard: 1, Good: 3, Easy: 7 };
    const due = Date.now() + days[grade] * 86400000;
    const id = String(currentCard.c.id);
    const prev = state.flash[id];
    update({
      flash: { ...state.flash, [id]: { grade, due, reviews: (prev?.reviews ?? 0) + 1 } },
    });
    setFlipped(false);
    setCardIndex((i) => i + 1);
    toast(grade === "Again" ? "Card will come back in about 10 minutes." : `Card rescheduled — ${grade}.`);
  }

  // ---- bites ----
  const biteList = cfg.bites;
  const dueBites = biteList.filter((b) => {
    const s = state.bitesDone[b.id];
    // Never reviewed counts as due — otherwise the header says "nothing
    // due" while every bite is still unreviewed.
    return !s || s.nextDue <= Date.now();
  });
  const activeBiteObj = biteList.find((b) => b.id === activeBite) ?? null;
  // #22 — position of the open bite in the exam's bite order.
  const biteIdx = activeBiteObj ? biteList.findIndex((b) => b.id === activeBiteObj.id) : -1;

  function completeBite(biteId: string, label: string = "Bite") {
    const prev = state.bitesDone[biteId];
    const reviews = (prev?.reviews ?? 0) + 1;
    const days = BITE_REVIEW_DAYS[Math.min(reviews - 1, BITE_REVIEW_DAYS.length - 1)];
    const nextDue = Date.now() + days * 86400000;
    update({
      bitesDone: { ...state.bitesDone, [biteId]: { date: todayLocal(), reviews, nextDue } },
    });
    setBiteFlipped(false);
    toast(`${label} complete — review it again in ${days} day${days === 1 ? "" : "s"}. Spaced review is what makes it stick.`);
  }

  function startDailyQuiz() {
    if (mockPaused) { toast("Resume or finish your paused timed mock first — pause is a break, not study time."); return; }
    // Same 3 MCQ + 2 free-text mix as drills, drawn from the whole bank.
    const { picked: qs, allSeen } = pickMixed(cfg.questions, DRILL_MIX.mcq, DRILL_MIX.free, state.seen ?? {}, state.practice, isFreeQ);
    clearFreeMode("quiz:");
    // A new quiz is a clean slate: last quiz's answers must never leak
    // into it (same question ids can be drawn again).
    setQuizSelected({});
    setQuizRevealed({});
    setDailyDone(null);
    setDailyQs(qs);
    toast(
      allSeen
        ? "Daily 5-minute quiz — 5 questions, untimed. You have seen the whole bank, so this reviews your weakest first."
        : "Daily 5-minute quiz — 5 questions, untimed. Five minutes a day beats a weekly cram."
    );
  }

  // #6 — finish the daily quiz: score summary (MCQ graded, written
  // items self-scored with the same nudge/gate as drills), feed the
  // outcomes into the bank record like any other set, and update the
  // streak. MCQ answers already counted toward attemptsAnswered when
  // given (answerQuiz), so only the written attempts are added here.
  function finishDailyQuiz() {
    if (!dailyQs || dailyDone) return;
    const qa: Record<number, number> = {};
    for (const q of dailyQs) {
      const v = quizSelected[`quiz:${exam}:${q.id}`];
      if (v !== undefined) qa[q.id] = v;
    }
    const { score, attempted, entries } = scoreSet(dailyQs, qa, "practice", true);
    const pct = Math.round((score / dailyQs.length) * 100);
    const freeAttemptedCount = dailyQs.filter((q) => isFreeQ(q) && freeAttempted("practice", q, true)).length;
    update({
      ...bankOutcomePatch(entries, qa),
      attemptsAnswered: state.attemptsAnswered + freeAttemptedCount,
      seen: recordSeenMixed(state.seen ?? {}, entries),
    });
    setDailyDone({ score, total: dailyQs.length, pct });
    toast(
      pct >= 70
        ? `Daily quiz: ${score}/${dailyQs.length} (${pct}%) — nice work. Your streak is alive for today.`
        : `Daily quiz: ${score}/${dailyQs.length} (${pct}%). Review the explanations, then try tomorrow's quiz.`
    );
  }

  function logHours() {
    const n = parseFloat(hoursInput);
    if (!n || n <= 0) {
      toast("Enter the hours you studied, e.g. 2.5.");
      return;
    }
    update({ hoursLogged: state.hoursLogged + n });
    setHoursInput("");
    toast(`Logged ${n} study hours — ${fmtHours(state.hoursLogged + n)} of ${cfg.targetHoursLabel} so far. Keep going.`);
  }

  function markTopicDone(tid: string) {
    if (state.topicsDone[tid]) {
      const next = { ...state.topicsDone };
      delete next[tid];
      update({ topicsDone: next });
      toast("Marked as not done.");
    } else {
      update({ topicsDone: { ...state.topicsDone, [tid]: todayLocal() } });
      toast("Complete — nice work. One step closer to exam day.");
    }
  }

  function markSectionPassed(sid: string) {
    if (state.sectionsPassed[sid]) {
      const next = { ...state.sectionsPassed };
      delete next[sid];
      update({ sectionsPassed: next });
      toast("Section pass removed.");
      return;
    }
    const next = { ...state.sectionsPassed, [sid]: todayLocal() };
    const patch: Partial<ExamState> = { sectionsPassed: next };
    if (!state.firstPassDate) patch.firstPassDate = todayLocal();
    update(patch);
    const remaining = Object.keys(next).length;
    toast(
      remaining === 1
        ? `First section passed — the ${creditMonths}-month credit clock is now running. Keep the momentum going.`
        : "Section passed — well done. One more down."
    );
  }

  // Bank answers only. Drills, mixed sets, mocks and the daily quiz keep
  // their own attempt maps and never call this, so they can never mark a
  // bank question answered or reveal its answer. The in-memory key is
  // namespaced by exam ("cfa:1") so a bank answer on one track can never
  // show up as answered on another track (CFA, CISM and CISSP question
  // ids overlap). The persisted per-track record is keyed by question id
  // inside that track's own state.
  function answerPractice(qid: number, opt: number, correct: boolean) {
    const nsKey = `${exam}:${qid}`;
    if (revealed[nsKey]) return;
    setSelected((s) => ({ ...s, [nsKey]: opt }));
    setRevealed((r) => ({ ...r, [nsKey]: true }));
    const key = String(qid);
    const selectedPatch = { practiceSelected: { ...(state.practiceSelected ?? {}), [key]: opt } };
    // A wrong bank answer schedules a spaced re-test, like any other miss.
    const reviews = applyReviewOutcomes(state.reviews ?? {}, [{ id: qid, attempted: true, wrong: !correct }]);
    // Mistake notebook (Priority 4): one wrong bank answer is one miss.
    const missCounts = bumpMissCountForBankAnswer(state.missCounts ?? {}, state.practice, qid, !correct);
    if (state.practice[key] === undefined) {
      update({
        practice: { ...state.practice, [key]: correct },
        ...selectedPatch,
        practiceAnswered: state.practiceAnswered + 1,
        attemptsAnswered: state.attemptsAnswered + 1,
        reviews,
        missCounts,
      });
    } else {
      update({ practice: { ...state.practice, [key]: correct }, ...selectedPatch, reviews, missCounts });
    }
  }

  // Daily quiz answers live in their own namespaced map and are never
  // recorded in the bank — but they DO count as seen for rotation, so the
  // next draw prefers questions the quiz has not shown yet.
  function answerQuiz(qid: number, opt: number) {
    const nsKey = `quiz:${exam}:${qid}`;
    if (quizRevealed[nsKey]) return;
    setQuizSelected((s) => ({ ...s, [nsKey]: opt }));
    setQuizRevealed((r) => ({ ...r, [nsKey]: true }));
    const q = cfg.questions.find((x) => x.id === qid);
    update({
      attemptsAnswered: state.attemptsAnswered + 1,
      seen: q ? recordOneSeen(state.seen ?? {}, qid, opt !== q.answer) : state.seen ?? {},
    });
  }

  // Bank free-text self-score: commits the verdict to the bank record
  // (correctness only), like answerPractice does for MCQ. Re-scoring is
  // allowed — it is a self-assessment — but the counters only move on
  // the first commit.
  function answerFreePractice(qid: number, pct: number | null) {
    if (pct === null) return;
    const key = String(qid);
    const correct = pct >= FREE_TEXT_PASS_PCT;
    // A wrong bank answer schedules a spaced re-test, like any other miss.
    const reviews = applyReviewOutcomes(state.reviews ?? {}, [{ id: qid, attempted: true, wrong: !correct }]);
    // Mistake notebook (Priority 4): counts only when the verdict
    // changes to wrong, so re-scoring the same written answer never
    // inflates the count.
    const missCounts = bumpMissCountForBankAnswer(state.missCounts ?? {}, state.practice, qid, !correct);
    if (state.practice[key] === undefined) {
      update({
        practice: { ...state.practice, [key]: correct },
        practiceAnswered: state.practiceAnswered + 1,
        attemptsAnswered: state.attemptsAnswered + 1,
        reviews,
        missCounts,
      });
    } else {
      update({ practice: { ...state.practice, [key]: correct }, reviews, missCounts });
    }
  }

  // Toggle one key point on a free-text item's self-score checklist.
  // Bank items commit the verdict to the bank record; daily-quiz items
  // are recorded as seen now (the daily quiz has no finish handler);
  // drill / mixed / mock / full record at submit, so nothing is written
  // here for them.
  function toggleFreePoint(mode: string, q: Question, idx: number, quiz?: boolean) {
    const k = freeKey(mode, q.id, quiz);
    const cur = freeText[k] ?? { text: "", revealed: false, covered: {} };
    const covered = { ...cur.covered };
    if (covered[idx]) delete covered[idx];
    else covered[idx] = true;
    setFreeText((f) => ({ ...f, [k]: { ...cur, covered } }));
    const pts = freePoints(q);
    const pct = freeTextScorePct(Object.keys(covered).length, pts.length);
    if (pct === null) return;
    if (quiz) {
      update({ seen: recordOneSeen(state.seen ?? {}, q.id, pct < FREE_TEXT_PASS_PCT) });
    } else if (mode === "practice") {
      answerFreePractice(q.id, pct);
    }
  }

  const filteredTopics = useMemo(() => {
    const q = topicFilter.trim().toLowerCase();
    const list = cfg.sections.filter(
      (t) => !q || t.name.toLowerCase().includes(q) || t.short.toLowerCase().includes(q)
    );
    const weightMid = (w: string) => {
      const m = w.match(/([\d.]+)–([\d.]+)/);
      return m ? (parseFloat(m[1]) + parseFloat(m[2])) / 2 : 0;
    };
    if (topicSort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return [...list].sort((a, b) => weightMid(b.weight) - weightMid(a.weight));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicFilter, topicSort, exam]);

  const practiceList = cfg.questions.filter((q) => practiceTopic === "all" || q.topic === practiceTopic);

  const nextActions: string[] = [];
  if (!state.enrolled) nextActions.push(cfg.registerAction);
  if (exam === "cpa" && !state.nts) nextActions.push("Once your board approves you, NASBA issues your Notice to Schedule — mark it received in your study plan.");
  if (exam === "cpa" && !state.discipline) nextActions.push("Choose your Discipline (BAR, ISC or TCP) — compare them in the Section guides and pick the one after its Core section.");
  if (!state.planSet) nextActions.push("Set your study plan: pick a window and weekly hours, then follow the week-by-week schedule.");
  // Mastery directs the next session (Priority 1): the weakest measured
  // area, not the lowest readiness — readiness mixes guide completion
  // with accuracy, mastery is accuracy alone. Falls back to the old
  // readiness line only when nothing can be measured yet and there is
  // no unmeasured area to point at.
  // Spaced re-tests come first (Priority 2): due reviews outrank the
  // weakest-area line, the same order the dashboard's Next session card
  // uses.
  if (nextSessionRec.kind === "review")
    nextActions.push(
      `Review ${reviewInfo.counts.due} question${reviewInfo.counts.due === 1 ? "" : "s"} due for spaced re-test — answer ${reviewInfo.counts.due === 1 ? "it" : "them"} right and ${reviewInfo.counts.due === 1 ? "it moves" : "they move"} to the next review date.`
    );
  if (nextSessionRec.kind !== "warmup" && nextSessionRec.topicId) {
    const m = masteryByTopic[nextSessionRec.topicId];
    nextActions.push(
      nextSessionRec.kind === "drill"
        ? `Next session: ${nextSessionRec.topicName} — mastery ${m.pct}% on ${m.total} answers (${m.correct} right). Start a 5-question drill there.`
        : `Next session: ${nextSessionRec.topicName} — no area has enough answers to measure mastery yet. Answer ${MASTERY_MIN_ANSWERS - m.total} more question${MASTERY_MIN_ANSWERS - m.total === 1 ? "" : "s"} there and mastery will appear.`
    );
  } else if (weakestTopics.length && weakestTopics[0].r < 100)
    nextActions.push(`Work on your weakest ${cfg.sectionLabel.toLowerCase()}: ${weakestTopics[0].t.name} (readiness ${weakestTopics[0].r}%). Read its guide, then try its practice questions.`);
  if (dueBites.length > 0) nextActions.push(`Review ${dueBites.length} bite-size lesson${dueBites.length === 1 ? "" : "s"} due for spaced review.`);
  if (state.hoursLogged < TARGET_HOURS)
    nextActions.push(`Log more study hours — you are at ${fmtHours(state.hoursLogged)} of ${cfg.targetHoursLabel}. Even 30 focused minutes a day adds up.`);
  if (state.mockResults.length === 0) nextActions.push("Take your first timed mock — 20 questions at exam pace — to find your real weak spots.");
  else if (bestAnyMock < MOCK_BENCHMARK) nextActions.push(`Your best mock is ${bestAnyMock}% against the ${cfg.benchmarkName} — review the wrong answers and drill those ${cfg.sectionsLabel}.`);
  if (dueCards.length > 0) nextActions.push(`Review ${dueCards.length} flashcard${dueCards.length === 1 ? "" : "s"} due now.`);
  if (nextActions.length === 0) nextActions.push("You are in great shape — keep the mocks going and do a final spaced review the week before the exam.");

  const activeTopicObj = cfg.sections.find((t) => t.id === activeTopic) ?? null;
  // #22 — position of the open guide in the exam's section order, for
  // Previous / Next navigation at the bottom of the guide.
  const guideIdx = activeTopicObj ? cfg.sections.findIndex((s) => s.id === activeTopicObj.id) : -1;

  // When a guide opens, bring it into view: the panel renders below the
  // table, so on a phone it otherwise opened off-screen and looked dead.
  useEffect(() => {
    if (activeTopic) guideRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [activeTopic]);

  // Keep the dashboard carousel on a valid area when the track or the
  // taken-section list changes (e.g. a Discipline is chosen).
  useEffect(() => {
    setAreaIdx((i) => Math.min(i, Math.max(areaList.length - 1, 0)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaList.length, exam]);

  // When a bite's Drill button starts a drill, bring the drill into view
  // on the Practice page instead of leaving the user at the top of it.
  useEffect(() => {
    if (view === "practice" && biteReturn) drillRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view, biteReturn]);
  // Same for a drill started from a guide or the dashboard (#9): the
  // drill card sits below the ladder, so bring it into view.
  useEffect(() => {
    if (view === "practice" && drillQs) drillRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drillQs]);

  function donut(pct: number, size = 140) {
    const r = 58;
    const c = 2 * Math.PI * r;
    const off = c - (pct / 100) * c;
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label={`${pct}% complete`}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--cfa-border)" strokeWidth="12" />
        <circle
          cx="70" cy="70" r={r} fill="none" stroke="var(--cfa-primary)" strokeWidth="12"
          strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="66" textAnchor="middle" fontSize="26" fontWeight="700" fill="var(--cfa-text)">{pct}%</text>
        <text x="70" y="86" textAnchor="middle" fontSize="11" fill="var(--cfa-muted)">complete</text>
      </svg>
    );
  }

  function questionCard(q: Question, qi: number, opts: { mode: "practice" | "drill" | "mixed" | "mock" | "full" | "sim"; answers: Record<string | number, number>; onAnswer: (qid: number, oi: number) => void; quiz?: boolean; allowReveal?: boolean; locked?: boolean }) {
    // Practice answers are namespaced by exam; the daily quiz uses its own
    // namespace so quiz answers never touch the bank. Drill / mixed / mock
    // / full / sim use their own per-attempt maps, keyed by bare question id.
    const nsKey = opts.quiz ? `quiz:${exam}:${q.id}` : `${exam}:${q.id}`;
    const sel = opts.mode === "practice" ? opts.answers[nsKey] : opts.answers[q.id];
    const revealedMap = opts.quiz ? quizRevealed : revealed;
    const show = opts.mode === "practice" ? !!revealedMap[nsKey] : opts.mode === "drill" ? drillDone !== null : opts.mode === "mixed" ? mixedDone !== null : opts.mode === "full" ? fullDone !== null : opts.mode === "sim" ? simDone !== null : false;
    // 💡 Idea hints + difficulty tags: practice modes only (practice /
    // drill / mixed — the daily quiz rides on mode "practice"). Timed
    // mocks (mode "mock") and the full mock (mode "full") never
    // show hints or difficulty, keeping scoring honest and exam-real.
    const hintsOn = opts.mode === "practice" || opts.mode === "drill" || opts.mode === "mixed";
    const hintKey = `${exam}:${opts.mode}:${opts.quiz ? "quiz:" : ""}${q.id}`;
    const hintShown = hintsOn && !!q.hint && !!hintOpen[hintKey];
    const diffBadge =
      q.difficulty === "easy" ? { label: "Easy", cls: "text-bg-success" }
      : q.difficulty === "medium" ? { label: "Medium", cls: "text-bg-warning" }
      : q.difficulty === "hard" ? { label: "Hard", cls: "text-bg-danger" }
      : null;
    // Free-text (short-answer) item: write the answer, reveal the model
    // answer, then self-score against the key points — Interview Prep
    // keyword-rubric style. Timed mocks never auto-reveal: the model
    // answer only appears when this item is revealed or the mock is done.
    if (isFreeQ(q)) {
      const e = freeEntry(opts.mode, q.id, opts.quiz);
      const pts = freePoints(q);
      const score = freeScore(opts.mode, q, opts.quiz);
      const lab = freeLabel();
      const done = show || (opts.mode === "mock" && mockDone !== null);
      const showModel = (e.revealed && opts.allowReveal !== false) || done;
      const coveredCount = pts.filter((_, i) => e.covered[i]).length;
      return (
        <div key={q.id} className="card p-3 mb-3">
          <p className="mb-2">
            <strong>Q{qi + 1}.</strong>{" "}
            <span className="badge text-bg-warning ms-1">{lab.badge}</span>
            <span className="badge badge-soft ms-1" style={{ whiteSpace: "normal", textAlign: "left" }} title={`Syllabus: ${cfg.syllabusLabel} — ${syllabusTopicName(q)}`}>
              Syllabus: {syllabusTopicName(q)}
            </span>
            {hintsOn && diffBadge && (
              <span className={`badge ${diffBadge.cls} ms-1`}>{diffBadge.label}</span>
            )}
            {hintsOn && q.hint && (
              <button
                type="button"
                className="btn btn-outline-warning btn-sm ms-1 py-0"
                aria-pressed={hintShown}
                aria-label={`Idea — hint for question ${qi + 1}`}
                onClick={() => setHintOpen((prev) => ({ ...prev, [hintKey]: !prev[hintKey] }))}
              >
                💡 Idea
              </button>
            )}
          </p>
          <p>{q.question}</p>
          {hintShown && (
            <div className="alert alert-warning hint-clue py-2 px-3 mb-2">
              <strong>💡 Idea:</strong> {q.hint}
            </div>
          )}
          <p className="small text-muted mb-2">{lab.note}</p>
          <textarea
            className="form-control mb-2"
            rows={3}
            placeholder="Write your answer in your own words…"
            aria-label={`Your answer to question ${qi + 1}`}
            value={e.text}
            disabled={done || !!opts.locked}
            onChange={(ev) => setFreeEntry(opts.mode, q.id, { text: ev.target.value }, opts.quiz)}
          />
          <div className="mb-2">
            <LiveVoiceAnswer
              key={`${opts.quiz ? "quiz-" : ""}${opts.mode}-${q.id}`}
              question={q}
              onTranscript={(chunk) => appendFreeText(opts.mode, q.id, chunk, opts.quiz)}
              disabled={done || !!opts.locked}
            />
          </div>
          {!done && score === null && (opts.mode !== "practice" || opts.quiz) && opts.allowReveal !== false && (
            <div className={`alert py-2 px-3 mb-2 ${e.text.trim() ? "alert-warning" : "alert-info"}`}>
              {e.text.trim() ? "⚠ You have written an answer but have not scored it yet. " : ""}
              Write your answer, then reveal the model answer and tick the key points you covered — unscored written answers count as 0.
            </div>
          )}
          {!done && score === null && opts.allowReveal === false && e.text.trim() && (
            <div className="alert alert-info py-2 px-3 mb-2">
              Written — you will score it against the model answer after the clock stops.
            </div>
          )}
          {!showModel ? (
            opts.allowReveal === false ? (
              <p className="small text-muted mb-0">The model answer stays hidden until the clock stops — exam conditions.</p>
            ) : (
              <button className="btn btn-outline-primary btn-sm" onClick={() => setFreeEntry(opts.mode, q.id, { revealed: true }, opts.quiz)}>
                Reveal model answer
              </button>
            )
          ) : (
            <div className="alert alert-info mt-2 mb-0">
              <div><strong>Model answer:</strong> {modelAnswerOf(q)}</div>
              <div className="mt-2 mb-1"><strong>Key points — check the ones your answer covered:</strong></div>
              {pts.map((p, i) => (
                <div className="form-check" key={i}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`fp-${opts.quiz ? "quiz-" : ""}${opts.mode}-${q.id}-${i}`}
                    checked={!!e.covered[i]}
                    disabled={done || !e.text.trim()}
                    onChange={() => toggleFreePoint(opts.mode, q, i, opts.quiz)}
                  />
                  <label className="form-check-label" htmlFor={`fp-${opts.quiz ? "quiz-" : ""}${opts.mode}-${q.id}-${i}`}>
                    {p}
                  </label>
                </div>
              ))}
              <p className="mb-0 mt-2">
                {score === null
                  ? "Check the key points your answer covered to score yourself."
                  : <>You covered {coveredCount} of {pts.length} key points — <strong>{score}%</strong> {score >= FREE_TEXT_PASS_PCT ? "— counts as correct ✓" : `— below the ${FREE_TEXT_PASS_PCT}% mark, review the model answer and try it again.`}</>}
              </p>
            </div>
          )}
          {done && q.explanation && (
            <div className="alert alert-info mt-3 mb-0">
              <strong>Explanation:</strong> {q.explanation}
            </div>
          )}
        </div>
      );
    }
    return (
      <div key={q.id} className="card p-3 mb-3">
        <p className="mb-2">
          <strong>Q{qi + 1}.</strong>{" "}
          <span className="badge badge-soft ms-1" style={{ whiteSpace: "normal", textAlign: "left" }} title={`Syllabus: ${cfg.syllabusLabel} — ${syllabusTopicName(q)}`}>
            Syllabus: {syllabusTopicName(q)}
          </span>
          {hintsOn && diffBadge && (
            <span className={`badge ${diffBadge.cls} ms-1`}>{diffBadge.label}</span>
          )}
          {hintsOn && q.hint && (
            <button
              type="button"
              className="btn btn-outline-warning btn-sm ms-1 py-0"
              aria-pressed={hintShown}
              aria-label={`Idea — hint for question ${qi + 1}`}
              onClick={() => setHintOpen((prev) => ({ ...prev, [hintKey]: !prev[hintKey] }))}
            >
              💡 Idea
            </button>
          )}
        </p>
        <p>{q.question}</p>
        {hintShown && (
          <div className="alert alert-warning hint-clue py-2 px-3 mb-2">
            <strong>💡 Idea:</strong> {q.hint}
          </div>
        )}
        <div className="d-grid gap-2">
          {q.options.map((opt, oi) => {
            const isSelected = sel === oi;
            const isCorrect = q.answer === oi;
            const cls = show
              ? isCorrect
                ? "btn-success"
                : isSelected
                  ? "btn-danger"
                  : "btn-outline-secondary"
              : isSelected
                ? "btn-primary"
                : "btn-outline-secondary";
            return (
              <button
                key={oi}
                className={`btn text-start ${cls}`}
                disabled={show || !!opts.locked || (opts.mode === "practice" && !!revealedMap[nsKey])}
                onClick={() => opts.onAnswer(q.id, oi)}
              >
                {String.fromCharCode(65 + oi)}. {opt}
                {show && isCorrect ? " ✓" : ""}
                {show && isSelected && !isCorrect ? " ✗" : ""}
              </button>
            );
          })}
        </div>
        {show && (
          <div className="alert alert-info mt-3 mb-0">
            <strong>Explanation:</strong> {q.explanation}
          </div>
        )}
      </div>
    );
  }


  // #11 — wrong-answer review for a finished timed mock / full mock:
  // every question answered wrong (or not answered), with the question,
  // your answer, the correct answer and the explanation. Free-text
  // items show your written text, the model answer and your self-score
  // — never "Correct answer: undefined" (free items have no option
  // list, so q.options[q.answer] is never read for them).
  function renderWrongReview(qs: Question[], answers: Record<string | number, number>, mode: string, quiz?: boolean) {
    const wrong = qs.filter((q) => {
      if (isFreeQ(q)) return !freeCorrect(mode, q, quiz);
      return answers[q.id] !== q.answer;
    });
    if (wrong.length === 0)
      return <p className="text-success mb-0">A perfect run — every answer correct.</p>;
    return (
      <>
        {wrong.map((q) => {
          if (isFreeQ(q)) {
            const e = freeEntry(mode, q.id, quiz);
            const pts = freePoints(q);
            const score = freeScore(mode, q, quiz);
            const covered = pts.filter((_, i) => e.covered[i]).length;
            return (
              <div key={q.id} className="border rounded p-3 mb-2">
                <p className="mb-1"><strong>Syllabus: {syllabusTopicName(q)}:</strong> {q.question}</p>
                <p className="mb-1">Your answer: {e.text.trim() ? e.text : "No answer written — counts as 0."}</p>
                <p className="mb-1">Model answer: {modelAnswerOf(q)}</p>
                <p className="mb-1 small">
                  You covered {covered} of {pts.length} key points
                  {score !== null ? <> — <strong>{score}%</strong></> : " — not self-scored, so it counted as 0"}.
                </p>
                {q.explanation && <p className="mb-0 small"><strong>Explanation:</strong> {q.explanation}</p>}
              </div>
            );
          }
          return (
            <div key={q.id} className="border rounded p-3 mb-2">
              <p className="mb-1"><strong>Syllabus: {syllabusTopicName(q)}:</strong> {q.question}</p>
              <p className="mb-1 text-danger">Your answer: {answers[q.id] !== undefined ? q.options[answers[q.id]] : "No answer"}</p>
              <p className="mb-1 text-success">Correct answer: {q.options[q.answer]}</p>
              <p className="mb-0 small">{q.explanation}</p>
            </div>
          );
        })}
      </>
    );
  }

  // #6 — the daily quiz card, shared by the Bite-size, Dashboard and
  // Practice & mock views: 3 MCQ + 2 free, a finish button gated the
  // same way as drills (all answered, written items self-scored), and
  // a score summary with the streak once finished.
  function renderDailyQuiz() {
    if (!dailyQs) return null;
    const qa: Record<number, number> = {};
    for (const q of dailyQs) {
      const v = quizSelected[`quiz:${exam}:${q.id}`];
      if (v !== undefined) qa[q.id] = v;
    }
    const quizScore = scoreSet(dailyQs, qa, "practice", true);
    const quizUnscored = unscoredFreeCount(dailyQs, "practice", true);
    return (
      <div className="card p-3 mb-3 border-primary">
        <div className="d-flex justify-content-between align-items-center">
          <h3 className="h5 mb-0">Daily 5-minute quiz</h3>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => { setDailyQs(null); setDailyDone(null); }}>Close ✕</button>
        </div>
        <p className="small text-muted">Five questions, drawn at random. Answer them from memory — the effort of recalling is what makes it stick.</p>
        {dailyQs.map((q, qi) =>
          questionCard(q, qi, {
            mode: "practice",
            answers: quizSelected,
            quiz: true,
            onAnswer: (qid, oi) => answerQuiz(qid, oi),
          })
        )}
        {!dailyDone && (
          <div className="d-flex flex-wrap gap-2">
            <button
              className="btn btn-success"
              onClick={finishDailyQuiz}
              disabled={quizScore.attempted < dailyQs.length || quizUnscored > 0}
            >
              Finish daily quiz ({quizScore.attempted}/{dailyQs.length} answered{quizUnscored > 0 ? ` · ${quizUnscored} written answer${quizUnscored === 1 ? "" : "s"} still to self-score` : ""})
            </button>
            <button className="btn btn-outline-primary btn-sm" onClick={startDailyQuiz}>↻ New daily quiz</button>
          </div>
        )}
        {dailyDone && (
          <div className="alert alert-info mt-3 mb-0">
            Daily quiz: {dailyDone.score}/{dailyDone.total} ({dailyDone.pct}%) —{" "}
            {dailyDone.pct >= 70
              ? "at or above the 70% mark. Well done."
              : "below the 70% mark — review the explanations above and try again tomorrow."}
            {state.streakCount > 0 && <> 🔥 Your streak is {state.streakCount} day{state.streakCount === 1 ? "" : "s"} — a quiz a day keeps it alive.</>}
            <div className="mt-2">
              <button className="btn btn-outline-primary btn-sm" onClick={startDailyQuiz}>↻ New daily quiz</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---- Genie helper context: the app's own live data, rebuilt on every
  // render so Genie's answers always use the current numbers. Nothing
  // here is invented — every figure comes from the state above.
  const genieCtx: GenieContext = {
    exam,
    examName: cfg.name,
    readiness,
    verdictLabel: verdict.label,
    readinessParts: {
      coverage: Math.round(coverage * 40),
      hours: Math.round(hoursFrac * 25),
      accuracy: Math.round(accPts),
      mock: Math.round(Math.min(bestAnyMock / MOCK_BENCHMARK, 1) * 15),
    },
    coveragePct,
    topicsDone: takenDoneCount,
    topicsTotal: takenSectionIds.length,
    hoursLogged: state.hoursLogged,
    targetHours: TARGET_HOURS,
    targetHoursLabel: cfg.targetHoursLabel,
    practiceAnswered: practiceTotal,
    practiceAccuracy: Math.round(practiceAcc * 100),
    attemptsAnswered: state.attemptsAnswered,
    bestTimed,
    bestMixed,
    bestFull,
    bestExternal,
    mockExamsTaken,
    timedEligibleCount: state.mockResults.filter((m) => m.kind === "timed" && !m.paused).length,
    mockCounts: {
      timed: MockProgress.mockCount(state.mockResults, "timed"),
      mixed: MockProgress.mockCount(state.mockResults, "mixed"),
      full: MockProgress.mockCount(state.mockResults, "full"),
      external: MockProgress.mockCount(state.mockResults, "external"),
    },
    benchmark: MOCK_BENCHMARK,
    benchmarkName: cfg.benchmarkName,
    weakest: weakestTopics.map((w) => ({ name: w.t.name, readiness: w.r })),
    areas: areaList.map((t): GenieArea => {
      const acc = perTopicAcc[t.id];
      return {
        id: t.id,
        name: t.name,
        short: t.short,
        weight: t.weight,
        readiness: topicReadiness(t.id),
        completion: areaCompletion(t.id),
        guideDone: !!state.topicsDone[t.id],
        questionsTotal: questionsByTopic[t.id] ?? 0,
        questionsAnswered: answeredByTopic[t.id] ?? 0,
        accuracy: acc && acc.total > 0 ? Math.round((acc.correct / acc.total) * 100) : null,
        bitesTotal: bitesByTopic[t.id] ?? 0,
        bitesDone: bitesDoneByTopic[t.id] ?? 0,
        // Curated syllabus content, exactly as the app states it.
        weightNote: t.weightNote,
        questionsLabel: t.questions,
        hoursLabel: t.hours,
        summary: t.summary ?? [],
        rememberThis: t.rememberThis ?? "",
      };
    }),
    syllabusLabel: cfg.syllabusLabel,
    ladderUnlocked,
    drillPassed: drillPassedCount,
    examWindowLabel: examWindow.label,
    examWindowDates: examWindow.dates,
    examWindowRegistration: examWindow.registration,
    examWindowScheduling: examWindow.scheduling,
    examWindowReschedule: examWindow.reschedule,
    examWindowStatus: examWindow.status,
    daysToExam: exam === "cfa" ? daysToExam : null,
    questionBank: cfg.questions.length,
    mockBankCounts: exam === "cpa" ? sectionCounts(fullSection) : bankCounts,
    flashcardCount: cfg.flashcards.length,
    flashcardsReviewed: Object.values(state.flash).filter((f) => f.reviews > 0).length,
    flashcardsDue: cfg.flashcards.filter((c) => {
      const s = state.flash[String(c.id)];
      return !s || s.due <= Date.now();
    }).length,
    biteCount: cfg.bites.length,
    bitesDone: Object.keys(state.bitesDone).length,
    sectionLabel: cfg.sectionLabel,
    sections: cfg.sections.map((s) => ({ name: s.name, weight: s.weight })),
    cfaFacts:
      exam === "cfa"
        ? {
            format: FACTS.format,
            fees: FACTS.fees,
            calculators: FACTS.calculators,
            passRates: FACTS.passRates,
            mps: FACTS.mps,
            results: FACTS.results,
          }
        : null,
  };

  return (
    <div className="container-fluid p-0">
      <div className="row g-0">
        {/* Sidebar */}
        <aside className="col-lg-3 col-xl-2 sidebar p-3 no-print order-2 order-lg-1">
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="fs-3" aria-hidden="true">🎓</span>
            <div>
              <div className="fw-bold lh-1">Exam Prep <span className="beta-pill">Beta</span></div>
              <small className="text-muted">{cfg.name} · {cfg.tagline}</small>
            </div>
          </div>
          <p className="small text-muted mt-2">
            {cfg.sidebarBlurb}
          </p>
          <nav className="d-grid gap-1" aria-label="Sections">
            {NAV.map((n) => (
              <button
                key={n.id}
                className={`nav-link-cfa ${view === n.id ? "active" : ""}`}
                onClick={() => { if (mockPaused && n.id !== "practice") { toast("Resume or finish your paused timed mock first — questions stay hidden while paused."); return; } setView(n.id); }}
                aria-current={view === n.id ? "page" : undefined}
              >
                <span aria-hidden="true">{n.icon}</span> {n.id === "guides" ? cfg.guideLabel : n.id === "formulas" ? cfg.formulaLabel : n.label}
                {n.id === "flashcards" && dueCards.length > 0 && (
                  <span className="badge rounded-pill text-bg-warning ms-auto">{dueCards.length} due</span>
                )}
                {n.id === "bites" && dueBites.length > 0 && (
                  <span className="badge rounded-pill text-bg-warning ms-auto">{dueBites.length} due</span>
                )}
                {n.id === "mistakes" && notebookSum.total > 0 && (
                  <span className="badge rounded-pill text-bg-danger ms-auto">{notebookSum.total}</span>
                )}
                {n.id === "guides" && loaded && (
                  <span className="badge rounded-pill badge-soft ms-auto">
                    {takenDoneCount}/{takenSectionIds.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
          {/* First-render gate, same as the dashboard (Dec 4 UAT
              residual): Coverage / Readiness come from the stored
              root, so before `loaded` they flashed 0% / 0/100 on
              first load. Show the loading line until the stored
              root is in; a genuinely fresh guest still sees zeros
              afterwards (standing rule 9). */}
          <div className="card mt-3 p-3">
            {!loaded ? (
              <p className="small text-muted mb-0">Loading your progress…</p>
            ) : (
              <>
                <div className="d-flex justify-content-between small">
                  <span>Coverage</span>
                  <strong>{coveragePct}%</strong>
                </div>
                <div className="progress progress-thin mt-2" role="progressbar" aria-valuenow={coveragePct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="progress-bar" style={{ width: `${coveragePct}%` }} />
                </div>
                <div className="d-flex justify-content-between small mt-2">
                  <span>Readiness</span>
                  <strong>{readiness}/100</strong>
                </div>
                <div className="progress progress-thin mt-2" role="progressbar" aria-valuenow={readiness} aria-valuemin={0} aria-valuemax={100}>
                  <div className="progress-bar bg-success" style={{ width: `${readiness}%` }} />
                </div>
                <div className="small text-muted mt-2">
                  {exam === "cfa"
                    ? `${examWindow.label}: ${daysToExam === null ? "—" : daysToExam >= 0 ? `${daysToExam} days to go` : "exam window has passed"}`
                    : exam === "cpa"
                      ? creditDaysLeft
                        ? `Credit clock: ${creditDaysLeft.days} days left (until ${creditDaysLeft.end})`
                        : `No section passed yet — the ${creditMonths}-month clock starts at your first pass`
                      : "Year-round scheduling — book when your readiness is 80+."}
                </div>
                {state.streakCount > 0 && (
                  <div className="small mt-1">🔥 {state.streakCount}-day streak — keep it alive with 5 minutes today.</div>
                )}
                <button
                  className={`btn btn-sm w-100 mt-2 no-print ${resetArmed ? "btn-danger" : "btn-outline-secondary"}`}
                  onClick={handleStartFresh}
                >
                  {resetArmed ? "Click again to confirm reset" : "Start fresh — reset progress"}
                </button>
                {resetArmed && (
                  <p className="small text-danger mt-1 mb-0">This clears your sections, hours, practice, mocks, bites and flashcards for all five exams. Confirm within 30 seconds — after that, tap Start fresh again.</p>
                )}
              </>
            )}
          </div>
        </aside>

        {/* Main */}
        <main id="main-content" tabIndex={-1} className="col-lg-9 col-xl-10 p-3 p-md-4 order-1 order-lg-2">
          {foundPriorProgress && (
            <div className="alert alert-warning" role="status">
              <strong>Progress from a previous session was found in this browser</strong>
              <p className="mb-2 mt-1">
                {priorQuestions > 0
                  ? `${priorQuestions} question${priorQuestions === 1 ? "" : "s"} answered in total across all five exams — bank, drills, mocks and quizzes, repeats counted`
                  : "No questions answered yet"}
                {priorBestMock > 0 ? `, best mock ${priorBestMock}%` : ", no mock taken yet"}.
                This browser has no sign-in — progress is saved here only, as Guest. Continue with it, or start fresh?
              </p>
              <div className="d-flex flex-wrap gap-2">
                <button className="btn btn-primary btn-sm" onClick={() => setFoundPriorProgress(false)}>
                  Continue with this progress
                </button>
                <button className={`btn btn-sm ${resetArmed ? "btn-danger" : "btn-outline-danger"}`} onClick={handleStartFresh}>
                  {resetArmed ? "Click again to confirm — clears all progress" : "Start fresh"}
                </button>
              </div>
              {resetArmed && (
                <p className="small text-danger mt-2 mb-0">Start fresh clears your sections, hours, practice, mocks, bites and flashcards for all five exams. Confirm within 30 seconds.</p>
              )}
            </div>
          )}
          {pendingAttempt && !foundPriorProgress && !attemptMeta && (
            <div className="alert alert-info" role="status" data-testid="pending-attempt-banner">
              <strong>{pendingAttempt.mode === "timed" ? "A timed mock was left in progress" : "A strict attempt was left in progress"} ({EXAMS[pendingAttempt.exam].name})</strong>
              <p className="mb-2 mt-1">
                {pendingAttempt.mode === "timed"
                  ? pendingAttempt.paused
                    ? "It is paused — questions stay hidden until you resume. Resume it, or discard it."
                    : "The clock kept running while you were away. Resume against the deadline, or discard it."
                  : "Full mock / simulation clocks keep running while you are away — resume against the deadline. There is no discard for a strict attempt; if it expired, it auto-submits on resume."}
              </p>
              <div className="d-flex flex-wrap gap-2">
                <button className="btn btn-primary btn-sm" onClick={() => restoreAttempt(pendingAttempt)}>
                  {pendingAttempt.exam !== exam ? `Switch to ${EXAMS[pendingAttempt.exam].name} and resume` : "Resume attempt"}
                </button>
                {pendingAttempt.mode === "timed" && (
                  <button className="btn btn-outline-danger btn-sm" onClick={discardPendingAttempt}>Discard timed mock</button>
                )}
              </div>
            </div>
          )}
          {confirmFinish && (
            <div className="card p-3 shadow" role="alertdialog" aria-label="Confirm submit" data-testid="confirm-finish" style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 1080, width: "min(92vw, 420px)" }}>
              <h4 className="h6">Submit now?</h4>
              <p className="small mb-3">
                {confirmFinish.blanks > 0 ? `${confirmFinish.blanks} question${confirmFinish.blanks === 1 ? "" : "s"} still blank — blanks score as wrong. ` : "Every question is answered. "}
                {confirmFinish.unscored > 0 ? `${confirmFinish.unscored} written answer${confirmFinish.unscored === 1 ? "" : "s"} will be scored after the clock stops. ` : ""}
                This ends the {confirmFinish.mode === "timed" ? "timed mock" : confirmFinish.mode === "full" ? "full mock session" : "simulation session"} — there is no undo.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <button className="btn btn-success btn-sm" onClick={() => doFinish(confirmFinish.mode)}>Submit anyway</button>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => setConfirmFinish(null)}>Keep answering</button>
              </div>
            </div>
          )}
          <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-3 no-print">
            <div>
              <h1 className="h4 mb-0">{NAV.find((n) => n.id === view)?.id === "guides" ? cfg.guideLabel : NAV.find((n) => n.id === view)?.id === "formulas" ? cfg.formulaLabel : NAV.find((n) => n.id === view)?.label}</h1>
              <span className="beta-pill me-1">Beta</span><small className="text-muted">{cfg.name} · Guest — progress saved in this browser only, separately per exam</small>
            </div>
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <div className="btn-group" role="group" aria-label="Choose exam">
                <button
                  type="button"
                  className={`btn btn-sm ${exam === "cfa" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => switchExam("cfa")}
                  aria-pressed={exam === "cfa"}
                >
                  CFA Level I
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${exam === "cpa" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => switchExam("cpa")}
                  aria-pressed={exam === "cpa"}
                >
                  US CPA
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${exam === "cism" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => switchExam("cism")}
                  aria-pressed={exam === "cism"}
                >
                  CISM
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${exam === "cissp" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => switchExam("cissp")}
                  aria-pressed={exam === "cissp"}
                >
                  CISSP
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${exam === "databricks" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => switchExam("databricks")}
                  aria-pressed={exam === "databricks"}
                >
                  Databricks
                </button>
              </div>
              <button className="btn btn-outline-secondary btn-sm" onClick={toggleTheme} aria-label="Toggle dark mode">
                {theme === "dark" ? "☀ Light" : "◐ Dark"}
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}>
                ⎙ Print
              </button>
              <button className={`btn btn-sm ${resetArmed ? "btn-danger" : "btn-outline-secondary"}`} onClick={handleStartFresh}>
                {resetArmed ? "Click again to confirm reset" : "Start fresh"}
              </button>
            </div>
          </div>

          {/* ============ DASHBOARD ============ */}
          {/* First render never shows false zeros: the dashboard's
              numbers come from localStorage, which the client reads
              after mount — before `loaded` the SSR/default state is
              all zeros, and on a slow first load that flash sat on
              screen looking like lost progress (Dec 4 UAT). Show a
              loading card until the stored root is in; a genuinely
              fresh guest still sees zeros afterwards, which is correct
              (standing rule 9). */}
          {view === "dashboard" && !loaded && (
            <div className="card p-4" role="status">
              <p className="mb-0">Loading your progress…</p>
            </div>
          )}
          {view === "dashboard" && loaded && (
            <div>
              <div className="row g-3 mb-3">
                <div className="col-md-5">
                  <div className="card p-4 text-center h-100">
                    <h2 className="h5">Coverage — {cfg.name}</h2>
                    {donut(coveragePct, 170)}
                    <p className="small text-muted mb-0 mt-2">
                      {takenDoneCount} of {takenSectionIds.length} {cfg.sectionsLabel} guides complete · {practiceTotal} bank questions answered
                      {exam === "cpa" && <> — you take 4 sections (3 Core + 1 Discipline); the bank covers all 6 sections so any Discipline can be chosen.</>}
                    </p>
                  </div>
                </div>
                <div className="col-md-7">
                  <div className="card p-4 h-100">
                    <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                      <h2 className="h5 mb-0">Overall readiness</h2>
                      <span className={`badge text-bg-${verdict.cls} fs-6`}>{readiness}/100 · {verdict.label}</span>
                    </div>
                    <p className="mt-2 mb-3">{verdict.text}</p>
                    <div className="row g-2 text-center">
                      <div className="col-4">
                        <div className="fw-bold fs-5">{fmtHours(state.hoursLogged)} / {cfg.targetHoursLabel}</div>
                        <small className="text-muted">study hours</small>
                      </div>
                      <div className="col-4">
                        <div className="fw-bold fs-5">{mockExamsTaken}</div>
                        <small className="text-muted">mock exams taken</small>
                      </div>
                      <div className="col-4">
                        <div className="fw-bold fs-5">{MockProgress.bestMockTile(state.mockResults)}</div>
                        <small className="text-muted">best mock{MockProgress.mockCount(state.mockResults, "external") > 0 ? " (incl. external)" : ""}</small>
                      </div>
                    </div>
                    <p className="small text-muted mt-3 mb-0">
                      Topic drills passed: {drillPassedTakenCount} of {takenSectionIds.length} — the same drill passes the ladder on the Practice &amp; mock page counts, so the two can never disagree.
                    </p>
                    <p className="small text-muted mt-3 mb-0">
                      {exam === "cfa"
                        ? `${examWindow.label}: ${daysToExam === null ? "—" : daysToExam >= 0 ? `${daysToExam} days to go` : "exam window has passed"}`
                        : exam === "cpa"
                          ? creditDaysLeft
                            ? `Credit clock: ${creditDaysLeft.days} days left (until ${creditDaysLeft.end})`
                            : `No section passed yet — the ${creditMonths}-month clock starts at your first pass`
                          : "Year-round scheduling — book when your readiness is 80+."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Training path — same bitesDone the bites view writes,
                  derived by lib/paths.ts, so this card and the Training
                  view can never disagree (standing rule 6). */}
              <div className="card p-3 p-md-4 mb-3">
                <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                  <div>
                    <h2 className="h5 mb-1">Training — {cfg.short} path</h2>
                    <p className="mb-0 small text-muted">
                      {pathProg.done} of {pathProg.total} lessons done · {pathProg.pct}% ·{" "}
                      {pathProg.minutesDone} of {pathProg.minutesTotal} min learned
                      {pathProg.nextLesson
                        ? ` · Next: ${pathProg.nextLesson.title}`
                        : " · Path complete ✓"}
                    </p>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      if (pathProg.nextLesson) openPathLesson(exam, pathProg.nextLesson.id);
                      else { setPathStep(2); setView("paths"); }
                    }}
                  >
                    Continue training →
                  </button>
                </div>
                <div className="progress mt-2" role="progressbar" aria-valuenow={pathProg.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Training path progress">
                  <div className="progress-bar" style={{ width: `${pathProg.pct}%` }} />
                </div>
              </div>

              {/* Priority 1 — mastery directs the next session. Readiness
                  stays as the headline score; this card says what to do
                  next, and why, from accuracy alone. */}
              <div className="card p-3 p-md-4 mb-3 border-primary">
                <h2 className="h5 mb-1">{nextSessionRec.headline}</h2>
                <p className="mb-2">
                  {nextSessionRec.reason}
                  {nextSessionRec.kind === "drill" && practiceTotal > 0
                    ? ` You have answered ${practiceTotal} bank question${practiceTotal === 1 ? "" : "s"} overall — but answering is not the same as knowing.`
                    : ""}
                </p>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (nextSessionRec.kind === "review") {
                      startReviewDrill();
                      setView("practice");
                    } else if (nextSessionRec.topicId) {
                      startDrillFor(nextSessionRec.topicId);
                      setView("practice");
                    }
                  }}
                >
                  {nextSessionRec.actionLabel}
                </button>
              </div>

              {/* Priority 5 — personalized study schedule + readiness
                  forecast: what to study on which day up to the exam,
                  and where readiness is heading at the pace the
                  learner is actually going. */}
              <div className="card p-3 p-md-4 mb-3 border-primary">
                <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                  <h2 className="h5 mb-0">
                    Your study plan — {exam === "cfa" ? examWindow.label : fmtDate(new Date(scheduleTargetMs))}
                  </h2>
                  <button className="btn btn-primary btn-sm" onClick={() => setView("plan")}>
                    See the full plan →
                  </button>
                </div>
                {studySchedule.note ? (
                  <p className="small text-muted mb-0 mt-2">{studySchedule.note}</p>
                ) : (
                  <>
                    <p className="mb-1 mt-2">
                      {forecastHeadline}
                      {forecastBlockedLine ? ` ${forecastBlockedLine}` : ""}
                    </p>
                    <p className="small text-muted mb-2">{readinessForecast.basis}</p>
                    <ul className="list-unstyled small mb-0">
                      {studySchedule.days.slice(0, 7).map((d) => (
                        <li key={d.dateMs} className="border-top py-2">
                          <strong>{fmtDate(new Date(d.dateMs))}</strong> — {d.focus}
                          <div className="text-muted">{d.why}</div>
                        </li>
                      ))}
                    </ul>
                    <p className="small text-muted mb-0 mt-2">
                      {studySchedule.studyDays} study days to the exam · Sundays off ·{" "}
                      {studySchedule.dueReviewCount} re-test{studySchedule.dueReviewCount === 1 ? "" : "s"} scheduled.
                    </p>
                  </>
                )}
              </div>

              {/* Priority 2 — spaced repetition: what is due for re-test.
                  Shown whenever anything is on the schedule, even when
                  nothing is due yet, so the next review date is visible. */}
              {reviewInfo.counts.total > 0 && (
                <div className="card p-3 p-md-4 mb-3">
                  <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                    <h2 className="h5 mb-0">Due for review — {reviewInfo.counts.due} due now</h2>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        startReviewDrill();
                        setView("practice");
                      }}
                      disabled={reviewInfo.counts.due === 0}
                    >
                      Start review drill →
                    </button>
                  </div>
                  <p className="small text-muted mb-0 mt-2">
                    Missed questions come back after 1 day, then 3, then 7 — answer one right and it moves to its next date; miss it and it comes back tomorrow.
                    {reviewInfo.counts.scheduled > 0
                      ? ` ${reviewInfo.counts.scheduled} more scheduled${reviewInfo.counts.nextDueAt ? ` — next ${formatDueIn(reviewInfo.counts.nextDueAt)}` : ""}.`
                      : " Nothing else scheduled."}
                  </p>
                  {/* Priority 3 — the P2 gap fix: the scheduled questions
                      themselves, with their due dates, not just a count. */}
                  <button
                    className="btn btn-sm btn-outline-secondary mt-2"
                    onClick={() => setShowReviewList((v) => !v)}
                    aria-expanded={showReviewList}
                  >
                    {showReviewList ? "Hide scheduled questions ▲" : `Show scheduled questions (${reviewInfo.reviewItems.length}) ▼`}
                  </button>
                  {showReviewList && (
                    <ul className="list-unstyled small mt-2 mb-0">
                      {reviewInfo.reviewItems.map((item) => (
                        <li key={item.id} className="border-top py-2">
                          <div>
                            {item.text.length > 110 ? `${item.text.slice(0, 110)}…` : item.text}
                          </div>
                          <div className="text-muted">
                            {item.topicName} ·{" "}
                            {item.stage === 0 ? "Review in 1 day" : item.stage === 1 ? "Review in 3 days" : "Review in 7 days"} ·{" "}
                            {item.due ? "due today" : `${formatDueIn(item.dueAt)} — ${new Date(item.dueAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`}
                            {item.failedRetest ? " · Missed again" : ""}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Priority 4 — mistake notebook summary: the pattern in
                  one line, with a way in. Only when anything is missed. */}
              {notebookSum.total > 0 && (
                <div className="card p-3 p-md-4 mb-3">
                  <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                    <h2 className="h5 mb-0">Mistake notebook — {notebookSum.total} mistake{notebookSum.total === 1 ? "" : "s"}</h2>
                    <button className="btn btn-primary btn-sm" onClick={() => setView("mistakes")}>
                      Open notebook →
                    </button>
                  </div>
                  <p className="small text-muted mb-0 mt-2">
                    {notebookSum.byTopic.length > 0 && (
                      <>Most in {notebookSum.byTopic[0].topicName} ({notebookSum.byTopic[0].count}){notebookSum.byTopic.length > 1 ? `, then ${notebookSum.byTopic[1].topicName} (${notebookSum.byTopic[1].count})` : ""}. </>
                    )}
                    {notebookSum.missedAgain > 0 && <>{notebookSum.missedAgain} missed again after a re-test. </>}
                    {notebookSum.multiMiss > 0 && <>{notebookSum.multiMiss} missed more than once. </>}
                    {notebookSum.dueNow > 0 && <>{notebookSum.dueNow} due for review now. </>}
                    Each entry shows what you got wrong, the right answer, and why — review one, or drill the whole topic.
                  </p>
                </div>
              )}

              {/* Concept mastery by area — mastered vs weak, per area */}
              <div className="card p-3 p-md-4 mb-3">
                <h2 className="h5 mb-1">Concept mastery — {cfg.name}</h2>
                <p className="small text-muted mb-3">
                  Mastery is accuracy across attempts, damped until enough answers exist — {MASTERY_MIN_ANSWERS} answers to measure, counts fully at 10. A lucky 2/2 never reads as mastered, and an area with too few answers says so instead of guessing.
                </p>
                {areaList.map((t) => {
                  const m = masteryByTopic[t.id];
                  const rs = reviewInfo.byTopic[t.id];
                  return (
                    <div key={t.id} className="mb-2">
                      <div className="d-flex justify-content-between small gap-2">
                        <span>
                          {t.name} <span className={`badge ${masteryBadgeClass(m.band)}`}>{m.label}</span>
                          {/* Priority 2: a re-test failed in this area, so
                              its mastery is not held — say so plainly. */}
                          {rs?.failedRetest && <span className="badge bg-warning text-dark ms-1">Needs review</span>}
                        </span>
                        <strong>{m.measured ? `${m.pct}%` : "—"}</strong>
                      </div>
                      <div className="progress progress-thin" role="progressbar" aria-valuenow={m.measured ? m.pct : 0} aria-valuemin={0} aria-valuemax={100}>
                        <div
                          className={`progress-bar ${m.band === "mastered" ? "bg-success" : m.band === "nearly" ? "bg-primary" : m.band === "building" ? "bg-warning" : m.band === "weak" ? "bg-danger" : "bg-secondary"}`}
                          style={{ width: `${m.measured ? m.pct : 0}%` }}
                        />
                      </div>
                      <small className="text-muted">
                        {m.measured ? `${m.correct} of ${m.total} right` : `${m.total} answered — ${MASTERY_MIN_ANSWERS - m.total} more to measure mastery`}
                        {rs && rs.due > 0 ? ` · ${rs.due} due for review` : ""}
                        {rs?.failedRetest && m.band === "mastered" ? " — a re-test failed, so mastery is not held yet" : ""}
                      </small>
                    </div>
                  );
                })}
              </div>

              {/* Priority 3 — topic weakness analysis: WHY each weak area
                  is weak, weakest first. Only measured areas below
                  mastered appear — a mastered area has nothing to
                  diagnose, and an unmeasured one has nothing to
                  diagnose with. */}
              {weakTopics.length > 0 && (
                <div className="card p-3 p-md-4 mb-3">
                  <h2 className="h5 mb-1">Where you're weakest — and why</h2>
                  <p className="small text-muted mb-3">
                    Weakest areas first. The missed questions are ranked by how persistent the miss is — a failed re-test outranks a first miss. The bank has no per-concept tag, so the missed questions themselves are the concepts to fix.
                  </p>
                  {weakTopics.map((t) => {
                    const m = masteryByTopic[t.id];
                    const wk = weaknessByTopic[t.id];
                    const open = weakOpenTopic === t.id;
                    const levelLabel: Record<WeaknessDifficulty, string> = {
                      easy: "Easy (foundations)",
                      medium: "Medium (application)",
                      hard: "Hard (edge cases and traps)",
                      untagged: "Untagged",
                    };
                    const failedCount = wk.missed.filter((x) => x.failedRetest).length;
                    const whyParts: string[] = [];
                    if (wk.weakestLevel && wk.weakestLevel.level !== "untagged") {
                      whyParts.push(`${levelLabel[wk.weakestLevel.level]} ${wk.weakestLevel.correct} of ${wk.weakestLevel.total} right`);
                    }
                    if (
                      wk.byType.free.total > 0 &&
                      wk.byType.free.pct !== null &&
                      wk.byType.mcq.pct !== null &&
                      wk.byType.free.pct < wk.byType.mcq.pct
                    ) {
                      whyParts.push(`free-text ${wk.byType.free.correct} of ${wk.byType.free.total} right`);
                    }
                    if (wk.missed.length > 0) {
                      whyParts.push(`${wk.missed.length} missed${failedCount > 0 ? `, ${failedCount} missed again` : ""}`);
                    }
                    const why =
                      whyParts.length > 0
                        ? whyParts.join(" · ")
                        : "Few answers so far — the reading firms up as you answer more.";
                    return (
                      <div key={t.id} className="mb-2">
                        <div className="d-flex justify-content-between small gap-2">
                          <span>
                            {t.name} <span className={`badge ${masteryBadgeClass(m.band)}`}>{m.label}</span>
                          </span>
                          <strong>{m.pct}%</strong>
                        </div>
                        <small className="text-muted d-block">{why}</small>
                        <button
                          className="btn btn-sm btn-outline-secondary mt-1"
                          onClick={() => setWeakOpenTopic(open ? null : t.id)}
                          aria-expanded={open}
                        >
                          {open ? "Hide the detail ▲" : "Why is this weak? ▼"}
                        </button>
                        {open && (
                          <div className="mt-2 small">
                            <div className="mb-1">
                              <strong>By question type: </strong>
                              {wk.byType.mcq.total > 0 && (
                                <>Multiple choice {wk.byType.mcq.correct} of {wk.byType.mcq.total} right ({wk.byType.mcq.pct}%)</>
                              )}
                              {wk.byType.mcq.total > 0 && wk.byType.free.total > 0 && " · "}
                              {wk.byType.free.total > 0 && (
                                <>Free-text {wk.byType.free.correct} of {wk.byType.free.total} right ({wk.byType.free.pct}%)</>
                              )}
                            </div>
                            <div className="mb-1">
                              <strong>By difficulty: </strong>
                              {(["easy", "medium", "hard", "untagged"] as const)
                                .filter((lv) => wk.byDifficulty[lv].total > 0)
                                .map((lv, i, arr) => (
                                  <span key={lv}>
                                    {levelLabel[lv]} {wk.byDifficulty[lv].correct} of {wk.byDifficulty[lv].total} right (
                                    {wk.byDifficulty[lv].pct}%)
                                    {i < arr.length - 1 ? " · " : ""}
                                  </span>
                                ))}
                            </div>
                            <div className="mb-1">
                              <strong>Trend: </strong>
                              {wk.trend
                                ? wk.trend.direction === "improving"
                                  ? `Improving — ${wk.trend.recentPct}% on your last ${wk.trend.recentN} vs ${wk.trend.earlierPct}% before.`
                                  : wk.trend.direction === "worsening"
                                    ? `Getting worse — ${wk.trend.recentPct}% on your last ${wk.trend.recentN} vs ${wk.trend.earlierPct}% before.`
                                    : `Flat — ${wk.trend.recentPct}% on your last ${wk.trend.recentN} vs ${wk.trend.earlierPct}% before.`
                                : "Not enough history to show a trend yet."}
                            </div>
                            {wk.weakestLevel && wk.weakestLevel.level !== "untagged" && (
                              <div className="mb-1">
                                <strong>Weakest level: </strong>
                                {levelLabel[wk.weakestLevel.level]} — {wk.weakestLevel.correct} of {wk.weakestLevel.total} right.
                                Start here.
                              </div>
                            )}
                            {wk.missed.length > 0 ? (
                              <>
                                <div className="mb-1">
                                  <strong>Missed most:</strong>
                                </div>
                                <ul className="list-unstyled mb-2">
                                  {wk.missed.slice(0, 5).map((item) => (
                                    <li key={item.id} className="border-top py-1">
                                      <div>{item.question.length > 110 ? `${item.question.slice(0, 110)}…` : item.question}</div>
                                      <div className="text-muted">
                                        {item.type === "free" ? "Free-text" : "Multiple choice"} · {levelLabel[item.difficulty]}
                                        {item.failedRetest ? " · Missed again" : ""}
                                        {item.due ? " · Due now" : item.dueAt ? ` · ${formatDueIn(item.dueAt)}` : ""}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                                <button
                                  className="btn btn-primary btn-sm"
                                  onClick={() => {
                                    startWeaknessDrill(t.id);
                                    setView("practice");
                                  }}
                                >
                                  Drill the weakest →
                                </button>
                              </>
                            ) : (
                              <p className="text-muted mb-0">
                                Nothing missed yet — this area reads weak only because it has few answers; answer more and the
                                reading firms up.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Area carousel — one area at a time, no long scroll */}
              <div className="card p-3 p-md-4">
                <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                  <h2 className="h5 mb-0">
                    {areaList.length > 0 ? `${areaList[areaIdx]?.name ?? ""} — ${areaIdx + 1} of ${areaList.length}` : "No areas yet"}
                  </h2>
                  <span className="small text-muted">Swipe on mobile, or use Next →</span>
                </div>
                <div
                  className="area-carousel mt-3"
                  onTouchStart={onAreaTouchStart}
                  onTouchEnd={onAreaTouchEnd}
                  tabIndex={0}
                  onKeyDown={onAreaKeyDown}
                  aria-roledescription="carousel"
                  aria-label={`${cfg.sectionLabel} progress — area ${areaIdx + 1} of ${areaList.length}`}
                >
                  {areaList.length > 0 && areaList[areaIdx] && renderAreaCard(areaList[areaIdx])}
                </div>
                <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
                  <button className="btn btn-outline-primary" onClick={prevArea} disabled={areaIdx === 0} aria-label="Previous area">
                    ← Previous
                  </button>
                  <div className="d-flex gap-2 align-items-center" role="tablist" aria-label="Choose area">
                    {areaList.map((t, i) => (
                      <button
                        key={t.id}
                        className={`area-dot ${i === areaIdx ? "active" : ""}`}
                        onClick={() => setAreaIdx(i)}
                        aria-label={`${t.name} — ${i + 1} of ${areaList.length}`}
                        aria-current={i === areaIdx ? "true" : undefined}
                      />
                    ))}
                  </div>
                  <button className="btn btn-primary" onClick={nextArea} disabled={areaIdx >= areaList.length - 1} aria-label="Next area">
                    Next →
                  </button>
                </div>
              </div>

              {/* #6 — daily quiz entry point on the Dashboard too, not just Bites */}
              <div className="card p-3 mt-3">
                <div className="d-flex flex-wrap gap-2 align-items-center">
                  <button className="btn btn-primary btn-sm" onClick={startDailyQuiz}>
                    ▶ Daily 5-minute quiz
                  </button>
                  <span className="small text-muted">
                    5 questions · untimed · every day — finishing it updates your streak{state.streakCount > 0 ? ` (🔥 ${state.streakCount}-day streak)` : ""}.
                  </span>
                </div>
              </div>
              {renderDailyQuiz()}
            </div>
          )}

          {/* ============ MISTAKE NOTEBOOK (Priority 4) ============ */}
          {view === "mistakes" && (
            <div>
              <div className="card p-3 p-md-4 mb-3">
                <h2 className="h5 mb-1">Mistake notebook</h2>
                <p className="small text-muted mb-0">
                  Every question you have answered wrong, in one place — what you got wrong, the right answer, and why. Separate from the question bank: this is the list to clear, not the list to work through.
                  Miss counts count every wrong answer in drills, mocks, the daily quiz and the bank; re-scoring the same written answer does not count twice. A question already wrong before the notebook arrived counts once.
                </p>
              </div>

              {notebookSum.total === 0 ? (
                <div className="card p-3 p-md-4 mb-3">
                  <p className="mb-0">
                    No mistakes yet — the notebook fills up as you miss questions. Answer a few and the patterns will show up here.
                  </p>
                </div>
              ) : (
                <>
                  {/* The pattern, in one place. */}
                  <div className="card p-3 p-md-4 mb-3">
                    <h3 className="h6 mb-2">The pattern — {notebookSum.total} mistake{notebookSum.total === 1 ? "" : "s"}</h3>
                    <div className="small mb-1">
                      <strong>By topic: </strong>
                      {notebookSum.byTopic.map((t, i) => (
                        <span key={t.topic}>
                          {t.topicName} {t.count}
                          {i < notebookSum.byTopic.length - 1 ? " · " : ""}
                        </span>
                      ))}
                    </div>
                    <div className="small mb-1">
                      <strong>By type: </strong>
                      Multiple choice {notebookSum.byType.mcq}
                      {notebookSum.byType.free > 0 && <> · Free-text {notebookSum.byType.free}</>}
                    </div>
                    <div className="small mb-1">
                      <strong>By difficulty: </strong>
                      {(["easy", "medium", "hard", "untagged"] as const)
                        .filter((lv) => notebookSum.byDifficulty[lv] > 0)
                        .map((lv, i, arr) => (
                          <span key={lv}>
                            {DIFFICULTY_LABELS[lv]} {notebookSum.byDifficulty[lv]}
                            {i < arr.length - 1 ? " · " : ""}
                          </span>
                        ))}
                    </div>
                    <div className="small mb-0">
                      {notebookSum.missedAgain > 0 && <>{notebookSum.missedAgain} missed again after a re-test. </>}
                      {notebookSum.multiMiss > 0 && <>{notebookSum.multiMiss} missed more than once. </>}
                      {notebookSum.dueNow > 0 && <>{notebookSum.dueNow} due for review now.</>}
                      {notebookSum.missedAgain === 0 && notebookSum.multiMiss === 0 && notebookSum.dueNow === 0 && (
                        <>Every mistake here is a first miss — clear them with a review drill before they come back.</>
                      )}
                    </div>
                  </div>

                  {/* Grouping — the patterns, one view at a time. */}
                  <div className="card p-3 p-md-4 mb-3">
                    <div className="d-flex flex-wrap gap-2 align-items-center mb-3" role="group" aria-label="Group mistakes by">
                      <span className="small text-muted">Group by:</span>
                      {(
                        [
                          ["topic", "Topic"],
                          ["type", "Type"],
                          ["difficulty", "Difficulty"],
                          ["misses", "Times missed"],
                        ] as [NotebookGroupBy, string][]
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          className={`btn btn-sm ${notebookGroupBy === key ? "btn-primary" : "btn-outline-secondary"}`}
                          onClick={() => setNotebookGroupBy(key)}
                          aria-pressed={notebookGroupBy === key}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {notebookGroups.map((group) => (
                      <div key={group.key} className="mb-3">
                        <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-2">
                          <h3 className="h6 mb-0">
                            {group.label} — {group.entries.length} mistake{group.entries.length === 1 ? "" : "s"}
                          </h3>
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => {
                              startNotebookDrill(group.entries.map((e) => e.id));
                              setView("practice");
                            }}
                          >
                            Review this group →
                          </button>
                        </div>
                        <ul className="list-unstyled mb-0">
                          {group.entries.map((entry) => {
                            const open = notebookOpenId === entry.id;
                            return (
                              <li key={entry.id} className="border-top py-2">
                                <div>{entry.question}</div>
                                <div className="small text-muted">
                                  {entry.topicName} · {entry.type === "free" ? "Free-text" : "Multiple choice"} · {DIFFICULTY_LABELS[entry.difficulty]}
                                  {entry.missCount > 1 ? ` · Missed ${entry.missCount}×` : " · Missed once"}
                                  {entry.failedRetest ? " · Missed again" : ""}
                                  {entry.due ? " · Due now" : entry.dueAt ? ` · ${formatDueIn(entry.dueAt)}` : ""}
                                </div>
                                <button
                                  className="btn btn-sm btn-outline-secondary mt-1"
                                  onClick={() => setNotebookOpenId(open ? null : entry.id)}
                                  aria-expanded={open}
                                >
                                  {open ? "Hide the answer ▲" : "Show the answer ▼"}
                                </button>
                                {open && (
                                  <div className="alert alert-info mt-2 mb-2 small">
                                    {entry.type === "free" ? (
                                      <>
                                        <div>
                                          <strong>Your last answer scored below the 60% mark.</strong>
                                        </div>
                                        {entry.modelAnswer && (
                                          <div className="mt-1">
                                            <strong>Model answer:</strong> {entry.modelAnswer}
                                          </div>
                                        )}
                                        {entry.keyPoints.length > 0 && (
                                          <div className="mt-1">
                                            <strong>Key points it should cover:</strong>
                                            <ul className="mb-0">
                                              {entry.keyPoints.map((kp, i) => (
                                                <li key={i}>{kp}</li>
                                              ))}
                                            </ul>
                                          </div>
                                        )}
                                      </>
                                    ) : (
                                      <>
                                        {entry.pickedOption && (
                                          <div>
                                            <strong>You picked:</strong> {entry.pickedOption}
                                          </div>
                                        )}
                                        {entry.correctOption && (
                                          <div className="mt-1">
                                            <strong>Correct answer:</strong> {entry.correctOption}
                                          </div>
                                        )}
                                      </>
                                    )}
                                    <div className="mt-2">
                                      <strong>Why — this tests {entry.topicName}:</strong> {entry.explanation}
                                    </div>
                                  </div>
                                )}
                                <div className="d-flex flex-wrap gap-2 mt-1">
                                  <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => {
                                      startNotebookDrill([entry.id]);
                                      setView("practice");
                                    }}
                                  >
                                    Review this →
                                  </button>
                                  <button
                                    className="btn btn-outline-primary btn-sm"
                                    onClick={() => {
                                      startNotebookTopicDrill(entry.topic);
                                      setView("practice");
                                    }}
                                  >
                                    Drill this topic →
                                  </button>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ============ STUDY PLAN ============ */}
          {view === "plan" && (
            <div>
              <div className="card p-3 mb-3">
                <h3 className="h5">Build your plan</h3>
                <div className="row g-3 align-items-end">
                  {exam === "cfa" ? (
                    <div className="col-md-5">
                      <label className="form-label" htmlFor="exam-window">Exam window</label>
                      <select
                        id="exam-window"
                        className="form-select"
                        value={state.examWindowId}
                        onChange={(e) => update({ examWindowId: e.target.value, planSet: false })}
                      >
                        {EXAM_WINDOWS.filter((w) => w.id !== "feb2027").map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.label} — {w.dates}
                          </option>
                        ))}
                      </select>
                      <small className="text-muted d-block mt-1">{examWindow.registration}</small>
                    </div>
                  ) : exam === "cpa" ? (
                    <div className="col-md-5">
                      <label className="form-label" htmlFor="first-section">First section</label>
                      <select
                        id="first-section"
                        className="form-select"
                        value={state.sectionOrder[0] ?? "far"}
                        onChange={(e) => {
                          const rest = state.sectionOrder.filter((s) => s !== e.target.value);
                          update({ sectionOrder: [e.target.value, ...rest], planSet: false });
                        }}
                      >
                        {["far", "aud", "reg"].map((sid) => (
                          <option key={sid} value={sid}>
                            {cfg.sections.find((s) => s.id === sid)?.short} — {cfg.sections.find((s) => s.id === sid)?.name}
                          </option>
                        ))}
                      </select>
                      <small className="text-muted d-block mt-1">
                        FAR first is the common guidance — largest section, starts the {creditMonths}-month clock on your strongest footing. Order: {[...state.sectionOrder, ...(state.discipline ? [state.discipline] : [])].map((s) => cfg.sections.find((x) => x.id === s)?.short).join(" → ")}
                      </small>
                    </div>
                  ) : (
                    <div className="col-md-5">
                      <label className="form-label">Domain order</label>
                      <p className="small text-muted mb-0">
                        12-week plan in exam-weight order: {cfg.sections.map((s) => `${s.short} ${s.weight}`).join(" · ")}. The biggest domains get the most weeks. Adjust the hours per week and the plan stretches or shrinks to match.
                      </p>
                    </div>
                  )}
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="hpw">Hours per week: <strong>{state.hoursPerWeek}</strong></label>
                    <input
                      id="hpw"
                      type="range"
                      className="form-range"
                      min={4}
                      max={30}
                      step={1}
                      value={state.hoursPerWeek}
                      onChange={(e) => update({ hoursPerWeek: Number(e.target.value), planSet: false })}
                    />
                  </div>
                  <div className="col-md-3">
                    <button
                      className="btn btn-primary w-100"
                      onClick={() => { update({ planSet: true }); toast("Study plan set — milestone reached."); }}
                    >
                      {state.planSet ? "Plan set ✓ — update it" : "Set my plan"}
                    </button>
                  </div>
                </div>
                <p className="small text-muted mt-3 mb-0">
                  {exam === "cfa"
                    ? `${plan.weeks} weeks until ${examWindow.label} · about ${plan.totalHours} planned study hours at ${state.hoursPerWeek} hours a week (CFA Institute recommends ~${TARGET_HOURS} hours).${plan.totalHours < TARGET_HOURS ? ` That is below the ~${TARGET_HOURS}-hour target — consider raising your weekly hours or picking a later window.` : " That meets the ~300-hour target — well planned."} Review weeks are built in every fifth week, with a mock at about 70% of the way and a final mock in the last week.`
                    : exam === "cpa"
                      ? `${plan.weeks} weeks across ${[...state.sectionOrder, ...(state.discipline ? [state.discipline] : [])].length} sections · about ${plan.totalHours} planned study hours at ${state.hoursPerWeek} hours a week (prep providers estimate ${cfg.targetHoursLabel} hours in total). Each section ends with a full 4-hour simulation. Review weeks are built in every fifth week.`
                      : `${plan.weeks} weeks across ${cfg.sections.length} domains · about ${plan.totalHours} planned study hours at ${state.hoursPerWeek} hours a week (prep providers estimate ${cfg.targetHoursLabel} hours in total). The plan ends with a full-bank timed simulation in the last week. Review weeks are built in every fifth week.`}
                </p>
              </div>
              {/* Registration + hours — moved here from the old journey view */}
              <div className="card p-3 mb-3">
                <h3 className="h5">Registration</h3>
                {!state.enrolled ? (
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    <span className="small text-muted flex-grow-1">{cfg.registerAction}</span>
                    <button className="btn btn-primary btn-sm" onClick={() => { update({ enrolled: true }); toast(`${cfg.enrollLabel} — done. Now set your study plan.`); }}>
                      {cfg.enrollAction}
                    </button>
                  </div>
                ) : (
                  <p className="mb-1">✓ {cfg.enrollLabel}</p>
                )}
                {exam === "cpa" && state.enrolled && !state.nts && (
                  <button className="btn btn-primary btn-sm mt-2" onClick={() => { update({ nts: true }); toast("NTS received — book your first section at Prometric."); }}>
                    Mark NTS received
                  </button>
                )}
                {exam === "cpa" && state.enrolled && state.nts && (
                  <p className="small text-muted mb-0 mt-2">✓ Notice to Schedule received — book at Prometric.</p>
                )}
              </div>
              <div className="card p-3 mb-3">
                <h3 className="h5">Log study hours</h3>
                <p className="small text-muted">{cfg.hoursBlurb} Log each session — small, steady sessions beat cramming.</p>
                <div className="input-group">
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="form-control"
                    placeholder="Hours, e.g. 2.5"
                    value={hoursInput}
                    onChange={(e) => setHoursInput(e.target.value)}
                    aria-label="Hours studied"
                  />
                  <button className="btn btn-primary" onClick={logHours}>Log hours</button>
                </div>
                <div className="progress progress-tall mt-3" role="progressbar" aria-valuenow={Math.round(hoursFrac * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <div className="progress-bar" style={{ width: `${Math.round(hoursFrac * 100)}%` }} />
                </div>
                <small className="text-muted">{fmtHours(state.hoursLogged)} of {cfg.targetHoursLabel} hours ({Math.round(hoursFrac * 100)}%)</small>
                {state.streakCount > 0 && <div className="small mt-2">🔥 {state.streakCount}-day streak. A 5-minute quiz keeps it alive.</div>}
              </div>
              {cfg.resources && cfg.resources.length > 0 && (
                <div className="card p-3 mb-3">
                  <h3 className="h5">Official &amp; community resources</h3>
                  <p className="small text-muted mb-2">
                    Databricks does not publish past exam questions, and there is no separate official practice exam — the official sample
                    questions are the 8 in the exam guide. Only official and community links are listed here.
                  </p>
                  <ul className="mb-0">
                    {cfg.resources.map((r) => (
                      <li key={r.url} className="mb-2">
                        <span className={`badge ${r.kind === "official" ? "text-bg-primary" : "text-bg-success"} me-2`}>
                          {r.kind === "official" ? "Official" : "Community"}
                        </span>
                        <a href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a>
                        <div className="small text-muted">{r.note}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {exam === "cpa" && (
                <div className="card p-3 mb-3">
                  <h3 className="h5">Choose your Discipline</h3>
                  <p className="small text-muted">Pick one — it builds on the Core section listed, so take that Core section first.</p>
                  {DISCIPLINES.map((d) => (
                    <div key={d.id} className={`border rounded p-3 mb-2 ${state.discipline === d.id ? "border-primary" : ""}`}>
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <strong>{d.short} — {d.name}</strong>
                          <div className="small text-muted">{d.buildsOn} · Pass rate {d.passRate}</div>
                          <div className="small mt-1"><strong>Suits:</strong> {d.suits}</div>
                          <div className="small"><strong>Watch out:</strong> {d.watchOut}</div>
                        </div>
                        <button
                          className={`btn btn-sm ${state.discipline === d.id ? "btn-primary" : "btn-outline-primary"}`}
                          onClick={() => { update({ discipline: d.id }); toast(`${d.short} chosen — ${d.buildsOn.split("—")[1]?.trim() ?? d.buildsOn}.`); }}
                        >
                          {state.discipline === d.id ? "Chosen ✓" : "Choose"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {exam === "cpa" && stateBoard && (
                <div className="card p-3 mb-3">
                  <h3 className="h5">My state board — {stateBoard.name}</h3>
                  <p className="small text-muted">CPA licensure rules are set by your state board, not by the AICPA. Pick your board and the credit clock and the exam guide follow its rules. Facts verified Nov 28, 2026 — confirm with the board before you apply.</p>
                  <label className="form-label" htmlFor="state-board">State board</label>
                  <select
                    id="state-board"
                    className="form-select mb-3"
                    value={state.stateBoardId}
                    onChange={(e) => update({ stateBoardId: e.target.value, pathway: "" })}
                  >
                    {STATE_BOARDS.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <p className="small mb-1"><strong>{stateBoard.boardName}</strong></p>
                  <h4 className="h6 mt-3">To sit for the exam — {stateBoard.sitHours}</h4>
                  <ul className="small mb-2">
                    {stateBoard.sitPoints.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                  <p className="small text-muted">{stateBoard.sitNote}</p>
                  {stateBoard.pathways.length > 1 ? (
                    <>
                      <h4 className="h6 mt-3">Licensure pathways — pick yours</h4>
                      <p className="small text-muted">{stateBoard.id === "wa" ? "Washington offers three routes to a licence (since Nov 20, 2025). " : ""}Your choice sets the experience requirement shown in your plan.</p>
                      {stateBoard.pathways.map((p) => (
                        <div key={p.id} className={`border rounded p-3 mb-2 ${state.pathway === p.id ? "border-primary" : ""}`}>
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div>
                              <strong>{p.label}</strong>
                              <div className="small text-muted">{p.education}</div>
                              <div className="small mt-1"><strong>Experience:</strong> {p.experience}</div>
                              {p.note && <div className="small text-muted">{p.note}</div>}
                            </div>
                            <button
                              className={`btn btn-sm ${state.pathway === p.id ? "btn-primary" : "btn-outline-primary"}`}
                              onClick={() => { update({ pathway: p.id }); toast(`${p.label} chosen — experience requirement: ${p.experience}.`); }}
                            >
                              {state.pathway === p.id ? "Chosen ✓" : "Choose"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </>
                  ) : (
                    <p className="small text-muted mt-3">{stateBoard.pathwayNote}</p>
                  )}
                  <h4 className="h6 mt-3">Credit window — {stateBoard.creditMonths} months</h4>
                  <p className="small mb-2">{stateBoard.creditNote}</p>
                  <h4 className="h6">Ethics</h4>
                  <p className="small mb-2">{stateBoard.ethics}</p>
                  <h4 className="h6">Experience</h4>
                  <p className="small mb-2">{stateBoard.experienceNote}</p>
                  <h4 className="h6">Keeping the licence</h4>
                  <p className="small mb-2">{stateBoard.cpe}</p>
                  {stateBoard.quirks.length > 0 && (
                    <>
                      <h4 className="h6">Good to know</h4>
                      <ul className="small mb-2">
                        {stateBoard.quirks.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <p className="small text-muted mb-0">{stateBoard.feeNote}</p>
                </div>
              )}
              <div className="card p-3">
                <h3 className="h5">Week-by-week plan — {exam === "cfa" ? examWindow.label : exam === "cpa" ? "your sections in order" : "your domains in weight order"}</h3>
                {/* Desktop table (md+). On phones the same weeks render
                    as stacked cards below — the 5-column table cannot
                    fit 390px (the year-boundary week alone, "Dec 30,
                    2026 – Jan 5, 2027", forces the Dates column past
                    200px), and the benchmark requires every label
                    legible with no clipped pills and no hidden column. */}
                <div className="table-responsive d-none d-md-block">
                  <table className="table table-sm table-hover align-middle">
                    <thead>
                      <tr>
                        <th>Done</th><th>Week</th><th>Dates</th><th>Focus</th><th>Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.rows.map((r) => (
                        <tr key={r.n} className={state.planWeeksDone[String(r.n)] ? "table-success" : ""}>
                          <td>
                            <input
                              type="checkbox"
                              className="form-check-input"
                              checked={!!state.planWeeksDone[String(r.n)]}
                              onChange={() => {
                                const next = { ...state.planWeeksDone };
                                if (next[String(r.n)]) delete next[String(r.n)];
                                else next[String(r.n)] = true;
                                update({ planWeeksDone: next });
                              }}
                              aria-label={`Mark week ${r.n} done`}
                            />
                          </td>
                          <td><strong>{r.n}</strong></td>
                          <td>{fmtRange(r.from, r.to)}</td>
                          <td>{r.focus}</td>
                          <td>
                            <span className={`badge ${r.type === "mock" ? "text-bg-primary" : r.type === "review" ? "text-bg-warning" : "text-bg-secondary"}`}>
                              {r.type === "mock" ? "Mock" : r.type === "review" ? "Review" : "Study"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Mobile stacked cards (<md): same weeks, same
                    checkbox, same Type badge, nothing hidden. */}
                <div className="d-md-none d-grid gap-2">
                  {plan.rows.map((r) => (
                    <div key={r.n} className={`border rounded p-3 ${state.planWeeksDone[String(r.n)] ? "border-success" : ""}`}>
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <strong>Week {r.n} · {fmtRange(r.from, r.to)}</strong>
                        <span className={`badge flex-shrink-0 ${r.type === "mock" ? "text-bg-primary" : r.type === "review" ? "text-bg-warning" : "text-bg-secondary"}`}>
                          {r.type === "mock" ? "Mock" : r.type === "review" ? "Review" : "Study"}
                        </span>
                      </div>
                      <div className="small text-muted mt-1">{r.focus}</div>
                      <label className="d-flex align-items-center gap-2 small mt-2 mb-0">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={!!state.planWeeksDone[String(r.n)]}
                          onChange={() => {
                            const next = { ...state.planWeeksDone };
                            if (next[String(r.n)]) delete next[String(r.n)];
                            else next[String(r.n)] = true;
                            update({ planWeeksDone: next });
                          }}
                          aria-label={`Mark week ${r.n} done`}
                        />
                        {state.planWeeksDone[String(r.n)] ? "Done ✓" : "Mark done"}
                      </label>
                    </div>
                  ))}
                </div>
                <p className="small text-muted mb-0">
                  Spaced review works: revisiting a topic a week after first learning it, then again a
                  month later, moves it from short-term memory into the kind that survives exam day.
                  Tick weeks off as you finish them.
                </p>
              </div>
              {/* Priority 5 — the personalized day-by-day schedule,
                  built from mastery, due reviews and notebook
                  mistakes, plus when each area is ready. */}
              <div className="card p-3">
                <h3 className="h5">Your personalized schedule — day by day</h3>
                {studySchedule.note ? (
                  <p className="small text-muted mb-0">{studySchedule.note}</p>
                ) : (
                  <>
                    <p className="small text-muted">
                      {studySchedule.studyDays} study days to {exam === "cfa" ? examWindow.label : fmtDate(new Date(scheduleTargetMs))} ·
                      Sundays off · weakest areas first · due re-tests on the day they fall due. This is the
                      generic week plan above, rebuilt from your own numbers.
                    </p>
                    <div className="table-responsive">
                      <table className="table table-hover align-middle">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Focus</th>
                            <th>Why</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(showAllScheduleDays ? studySchedule.days : studySchedule.days.slice(0, 14)).map((d) => (
                            <tr key={d.dateMs}>
                              <td>
                                <strong>{fmtDate(new Date(d.dateMs))}</strong>
                              </td>
                              <td>{d.focus}</td>
                              <td className="small text-muted">{d.why}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {studySchedule.days.length > 14 && (
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setShowAllScheduleDays((v) => !v)}
                        aria-expanded={showAllScheduleDays}
                      >
                        {showAllScheduleDays ? "Show the next 14 days only ▲" : `Show all ${studySchedule.days.length} days ▼`}
                      </button>
                    )}
                    <h4 className="h6 mt-3">When each area is ready</h4>
                    <ul className="small mb-0">
                      {readinessForecast.perTopic.map((t) => (
                        <li key={t.id}>
                          {t.short} — {t.note}
                        </li>
                      ))}
                    </ul>
                    <p className="small text-muted mt-2 mb-0">{readinessForecast.basis}</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ============ GUIDES ============ */}
          {view === "guides" && (
            <div>
              <div className="card p-3 mb-3">
                <div className="row g-2 align-items-end">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="topic-search">Search {cfg.sectionsLabel}</label>
                    <input id="topic-search" className="form-control" placeholder={cfg.guideSearchPlaceholder} value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="topic-sort">Sort by</label>
                    <select id="topic-sort" className="form-select" value={topicSort} onChange={(e) => setTopicSort(e.target.value as typeof topicSort)}>
                      <option value="weight">Exam weight (high → low)</option>
                      <option value="name">Name (A–Z)</option>
                      <option value="questions">Question count</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <div className="small text-muted">{filteredTopics.length} of {cfg.sections.length} {cfg.guideLabel.toLowerCase()} · {topicsDoneCount} complete</div>
                    {exam === "cpa" && (
                      <div className="small text-muted mt-1">The bank covers 6 sections (3 Core + 3 Disciplines) so any Discipline can be chosen — but you take 4 on exam day: the 3 Core sections plus the one Discipline you choose.</div>
                    )}
                  </div>
                </div>
              </div>
              {/* Desktop table (md+). On phones the same rows render as
                  stacked cards below — a 6-column table cannot fit
                  390px, and the benchmark requires every label legible
                  with no clipped pills and no hidden column. */}
              <div className="table-responsive d-none d-md-block">
                <table className="table table-hover table-cfa">
                  <thead>
                    <tr>
                      <th>{cfg.sectionLabel}</th><th>{exam === "cfa" ? "2027 weight" : exam === "cpa" ? "Format" : "Exam weight"}</th><th>{exam === "cfa" ? "Questions" : exam === "cpa" ? "MCQ + TBS" : "Questions"}</th><th>Study hours</th><th>Status</th><th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTopics.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <strong>{t.name}</strong>
                          <div className="small text-muted">{t.weightNote}</div>
                        </td>
                        <td><span className="badge text-bg-primary">{t.weight}</span></td>
                        <td>{t.questions}</td>
                        <td>{t.hours}</td>
                        <td>
                          {state.topicsDone[t.id] ? (
                            <span className="badge text-bg-success">Done ✓ {state.topicsDone[t.id]}</span>
                          ) : (
                            <span className="badge badge-soft">Not started</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary" onClick={() => setActiveTopic(t.id)}>
                            Open guide →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Mobile stacked cards (<md): same data, same action,
                  nothing hidden behind a horizontal scroll. */}
              <div className="d-md-none d-grid gap-2">
                {filteredTopics.map((t) => (
                  <div key={t.id} className="border rounded p-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <strong>{t.name}</strong>
                      <span className="badge text-bg-primary flex-shrink-0">{t.weight}</span>
                    </div>
                    <div className="small text-muted">{t.weightNote}</div>
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      <span className="badge badge-soft">{t.questions}</span>
                      <span className="badge badge-soft">{t.hours}</span>
                      {state.topicsDone[t.id] ? (
                        <span className="badge text-bg-success">Done ✓ {state.topicsDone[t.id]}</span>
                      ) : (
                        <span className="badge badge-soft">Not started</span>
                      )}
                    </div>
                    <button className="btn btn-sm btn-outline-primary mt-2" onClick={() => setActiveTopic(t.id)}>
                      Open guide →
                    </button>
                  </div>
                ))}
              </div>
              <p className="small text-muted">
                {cfg.guideFootnote}
              </p>

              {activeTopicObj && (
                <div ref={guideRef} className="card p-4 mt-3" role="dialog" aria-label={`${activeTopicObj.name} guide`}>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <h3 className="h4">{activeTopicObj.name}</h3>
                      <p className="mb-1">
                        <span className="badge text-bg-primary me-2">{activeTopicObj.weight}</span>
                        <span className="badge badge-soft me-2">{activeTopicObj.questions}</span>
                        <span className="badge badge-soft">{activeTopicObj.hours}</span>
                      </p>
                      <p className="small text-muted mb-0">{activeTopicObj.weightNote}</p>
                    </div>
                    <button className="btn btn-sm btn-outline-secondary no-print" onClick={() => setActiveTopic(null)}>Close ✕</button>
                  </div>
                  <hr />
                  {"blueprint" in activeTopicObj && Array.isArray((activeTopicObj as { blueprint?: { area: string; weight: string }[] }).blueprint) && (
                    <div className="mb-3">
                      <h4 className="h6">Blueprint — content areas (2026, unchanged in 2027)</h4>
                      <div className="table-responsive">
                        <table className="table table-sm">
                          <thead><tr><th>Content area</th><th>Weight</th></tr></thead>
                          <tbody>
                            {((activeTopicObj as { blueprint: { area: string; weight: string }[] }).blueprint).map((b, i) => (
                              <tr key={i}><td>{b.area}</td><td><span className="badge text-bg-primary">{b.weight}</span></td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {activeTopicObj.summary.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  <div className="remember-box mb-3">
                    <strong>Remember this — the single most-tested idea</strong>
                    <p className="mb-0 mt-1">{activeTopicObj.rememberThis}</p>
                  </div>
                  <h4 className="h6 mt-3">Mnemonics &amp; memory aids</h4>
                  {activeTopicObj.mnemonics.map((m, i) => (
                    <div key={i} className="mb-2">
                      <strong>{m.title}</strong>
                      <p className="mb-0">{m.text}</p>
                    </div>
                  ))}
                  <h4 className="h6 mt-3">Common traps</h4>
                  <ul>
                    {activeTopicObj.traps.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                  <h4 className="h6 mt-3">Key {exam === "cfa" ? "formulas" : "rules"}</h4>
                  {activeTopicObj.formulas.map((f, i) => (
                    <div key={i} className="mb-2">
                      <strong>{f.name}</strong>
                      <div className="formula-chip mt-1">{f.formula}</div>
                      <small className="text-muted">{f.note}</small>
                    </div>
                  ))}
                  {activeTopicObj.concepts && activeTopicObj.concepts.length > 0 && (
                    <>
                      <h4 className="h6 mt-3">Concept ladder — easy → hard</h4>
                      {activeTopicObj.concepts.map((c, i) => (
                        <div key={i} className="mb-2">
                          <span className={`badge ${c.level === "easy" ? "text-bg-success" : c.level === "medium" ? "text-bg-warning" : "text-bg-danger"} me-2`}>
                            {c.level === "easy" ? "Easy" : c.level === "medium" ? "Medium" : "Hard"}
                          </span>
                          <strong>{c.title}</strong>
                          <p className="mb-0">{c.text}</p>
                        </div>
                      ))}
                    </>
                  )}
                  <div className="d-flex flex-wrap gap-2 mt-3 no-print">
                    <button
                      className={`btn ${state.topicsDone[activeTopicObj.id] ? "btn-outline-success" : "btn-success"}`}
                      onClick={() => markTopicDone(activeTopicObj.id)}
                    >
                      {state.topicsDone[activeTopicObj.id] ? "✓ Done — mark as not done" : "Mark complete"}
                    </button>
                    {exam === "cpa" && (
                      <button
                        className={`btn ${state.sectionsPassed[activeTopicObj.id] ? "btn-outline-success" : "btn-warning"}`}
                        onClick={() => markSectionPassed(activeTopicObj.id)}
                      >
                        {state.sectionsPassed[activeTopicObj.id] ? `✓ Passed ${state.sectionsPassed[activeTopicObj.id]} — undo` : "Mark section passed"}
                      </button>
                    )}
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => { startDrillFor(activeTopicObj.id); setView("practice"); }}
                    >
                      Start {activeTopicObj.short} drill (5 questions) →
                    </button>
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => { setFlashTopic(activeTopicObj.name); setView("flashcards"); }}
                    >
                      Flashcards for this {cfg.sectionLabel.toLowerCase()} →
                    </button>
                  </div>
                  <div className="mt-3">
                    <h4 className="h6">Your accuracy on this {cfg.sectionLabel.toLowerCase()}</h4>
                    {perTopicAcc[activeTopicObj.id] ? (
                      <p className="mb-0">
                        {perTopicAcc[activeTopicObj.id].correct} of {perTopicAcc[activeTopicObj.id].total} practice questions correct
                        ({Math.round((perTopicAcc[activeTopicObj.id].correct / perTopicAcc[activeTopicObj.id].total) * 100)}%).
                      </p>
                    ) : (
                      <p className="text-muted mb-0">No practice questions answered yet for this {cfg.sectionLabel.toLowerCase()}.</p>
                    )}
                  </div>
                  <div className="d-flex flex-wrap justify-content-between gap-2 mt-4 pt-3 border-top no-print">
                    <button
                      className="btn btn-outline-primary btn-sm"
                      disabled={guideIdx <= 0}
                      onClick={() => setActiveTopic(cfg.sections[guideIdx - 1].id)}
                    >
                      ← Previous guide
                    </button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => setActiveTopic(null)}>
                      Close ✕
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={guideIdx < 0 || guideIdx >= cfg.sections.length - 1}
                      onClick={() => setActiveTopic(cfg.sections[guideIdx + 1].id)}
                    >
                      Next guide →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============ BITES ============ */}
          {view === "bites" && (
            <div>
              <div className="card p-3 mb-3">
                <div className="row g-3 align-items-end">
                  <div className="col-md-6">
                    <h3 className="h5 mb-1">Bite-size lessons — 5–10 minutes each</h3>
                    <p className="small text-muted mb-0">
                      One concept at a time: Learn → Recall → Drill (5 questions) → Review.
                      {dueBites.length > 0 ? ` ${dueBites.length} bite${dueBites.length === 1 ? "" : "s"} due for spaced review.` : " Nothing due right now — great."}
                      {state.streakCount > 0 ? ` 🔥 ${state.streakCount}-day streak.` : ""}
                    </p>
                  </div>
                  <div className="col-md-3">
                    <button className="btn btn-primary w-100" onClick={startDailyQuiz}>
                      ▶ Daily 5-minute quiz
                    </button>
                    <small className="text-muted d-block mt-1 text-center">5 questions · untimed · every day</small>
                  </div>
                  <div className="col-md-3">
                    <button
                      className="btn btn-outline-secondary w-100"
                      onClick={() => { setView("method"); }}
                    >
                      Why this works →
                    </button>
                    <small className="text-muted d-block mt-1 text-center">The science of remembering</small>
                  </div>
                </div>
              </div>

              {renderDailyQuiz()}

              {activeBiteObj ? (
                <div className="card p-4 mb-3">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <span className="badge text-bg-primary">{activeBiteObj.sectionName}</span>
                      <span className="badge badge-soft ms-2">~{activeBiteObj.minutes} minutes</span>
                      <h3 className="h4 mt-2">{activeBiteObj.title}</h3>
                    </div>
                    <button className="btn btn-sm btn-outline-secondary no-print" onClick={() => { setActiveBite(null); setBiteFlipped(false); }}>Close ✕</button>
                  </div>
                  <h4 className="h6 mt-2">1 · Learn</h4>
                  {activeBiteObj.learn.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  <h4 className="h6">Key points</h4>
                  <ul>
                    {activeBiteObj.keyPoints.map((k, i) => (
                      <li key={i}>{k}</li>
                    ))}
                  </ul>
                  <h4 className="h6">2 · Recall</h4>
                  <div className="card flashcard" style={{ minHeight: 180 }} onClick={() => setBiteFlipped((f) => !f)} role="button" tabIndex={0}
                    aria-label={biteFlipped ? "Recall answer — activate to show the question again" : "Recall question — activate to reveal the answer"}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setBiteFlipped((f) => !f); } }}>
                    <p className="fs-5 mb-1">{biteFlipped ? activeBiteObj.recallBack : activeBiteObj.recallFront}</p>
                    <small className="text-muted mt-3">{biteFlipped ? "Tap to see the question again" : "Tap to reveal the answer — try to recall it first"}</small>
                  </div>
                  <h4 className="h6 mt-3">3 · Drill</h4>
                  <p className="small text-muted">Five questions on {activeBiteObj.sectionName}. Answer them now, while the idea is fresh.</p>
                  <div className="d-flex flex-wrap gap-2 no-print">
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => { setPracticeTopic(activeBiteObj.sectionId); setBiteReturn(activeBiteObj.id); setView("practice"); startDrillFor(activeBiteObj.sectionId); }}
                    >
                      Drill {activeBiteObj.sectionName} (5 questions) →
                    </button>
                    <button className="btn btn-success" onClick={() => completeBite(activeBiteObj.id)}>
                      ✓ Mark bite complete — schedule review
                    </button>
                  </div>
                  <p className="small text-muted mt-2 mb-0">
                    4 · Review — after completing a bite, it comes back for spaced review at 1 day, 3 days, 7 days, then 14 days.
                    {state.bitesDone[activeBiteObj.id] ? ` You have reviewed this bite ${state.bitesDone[activeBiteObj.id].reviews} time${state.bitesDone[activeBiteObj.id].reviews === 1 ? "" : "s"}.` : ""}
                  </p>
                  <div className="d-flex flex-wrap justify-content-between gap-2 mt-4 pt-3 border-top no-print">
                    <button
                      className="btn btn-outline-primary btn-sm"
                      disabled={biteIdx <= 0}
                      onClick={() => { setActiveBite(biteList[biteIdx - 1].id); setBiteFlipped(false); }}
                    >
                      ← Previous bite
                    </button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => { setActiveBite(null); setBiteFlipped(false); }}>
                      Close ✕
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={biteIdx < 0 || biteIdx >= biteList.length - 1}
                      onClick={() => { setActiveBite(biteList[biteIdx + 1].id); setBiteFlipped(false); }}
                    >
                      Next bite →
                    </button>
                  </div>
                </div>
              ) : null}

              {cfg.sections.map((s) => {
                const bites = biteList.filter((b) => b.sectionId === s.id);
                if (bites.length === 0) return null;
                const doneCount = bites.filter((b) => state.bitesDone[b.id]).length;
                return (
                  <div key={s.id} className="card p-3 mb-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <h3 className="h5 mb-0">{s.name}</h3>
                      <span className="badge badge-soft">{doneCount}/{bites.length} bites done</span>
                    </div>
                    <div className="mt-2">
                      {bites.map((b) => {
                        const st = state.bitesDone[b.id];
                        const due = st && st.nextDue <= Date.now();
                        return (
                          <div key={b.id} className="d-flex flex-wrap gap-2 align-items-center justify-content-between border rounded p-2 mb-2">
                            <div>
                              <strong>{b.title}</strong>
                              <span className="text-muted small"> · ~{b.minutes} min</span>
                              {st ? (
                                <span className={`badge ms-2 ${due ? "text-bg-warning" : "text-bg-success"}`}>
                                  {due ? "Due for review" : `Done ✓ ×${st.reviews}`}
                                </span>
                              ) : (
                                <span className="badge badge-soft ms-2">New</span>
                              )}
                            </div>
                            <button className="btn btn-sm btn-outline-primary" onClick={() => { setActiveBite(b.id); setBiteFlipped(false); }}>
                              {st ? "Review bite →" : "Start bite →"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ============ PRACTICE ============ */}
          {view === "practice" && (
            <div>
              {/* #6 — daily quiz entry point on the Practice & mock page too */}
              <div className="card p-3 mb-3">
                <div className="d-flex flex-wrap gap-2 align-items-center">
                  <button className="btn btn-primary btn-sm" onClick={startDailyQuiz}>
                    ▶ Daily 5-minute quiz
                  </button>
                  <span className="small text-muted">
                    5 questions · untimed · every day — finishing it updates your streak{state.streakCount > 0 ? ` (🔥 ${state.streakCount}-day streak)` : ""}.
                  </span>
                </div>
              </div>
              {renderDailyQuiz()}

              {/* Ladder */}
              <div className="card p-3 mb-3">
                <h3 className="h5 mb-1">Progressive test ladder</h3>
                <p className="small text-muted mb-3">Climb one rung at a time. Each rung unlocks when the one below it is passed — the exam rewards mastery in order, not random effort.</p>
                <div className="row g-2">
                  {[
                    { n: 1, name: "Topic drill", detail: "5 questions · pass 60%", done: drillPassedCount > 0, status: `${drillPassedTakenCount}/${takenSectionIds.length} passed`, unlocked: ladderUnlocked.drill },
                    { n: 2, name: "Mixed set", detail: `20 questions · pass ${cfg.benchmarkName}`, done: mixedPassed, status: MockProgress.ladderStatus(state.mockResults, "mixed"), unlocked: ladderUnlocked.mixed },
                    { n: 3, name: "Timed mock", detail: `20 questions · ${TIMED_PACE_SECONDS[exam]} sec each · ${fmtClock(timedMockSeconds(exam))} · pass ${cfg.benchmarkName}`, done: timedPassed, status: MockProgress.ladderStatus(state.mockResults, "timed"), unlocked: ladderUnlocked.timed },
                    { n: 4, name: cfg.fullMockName, detail: fullCopy.detail, done: fullPassed, status: MockProgress.ladderStatus(state.mockResults, "full"), unlocked: ladderUnlocked.full },
                  ].map((r) => (
                    <div key={r.n} className="col-md-3">
                      <div className={`border rounded p-3 h-100 ${r.done ? "border-success" : ""}`}>
                        <div className="fw-bold">Rung {r.n} — {r.name} {r.done ? "✓" : ""}</div>
                        <div className="small text-muted">{r.detail}</div>
                        <div className="small mt-1">{r.status}</div>
                        {!r.unlocked && <div className="small text-warning mt-1">🔒 Locked — pass the rung below first</div>}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border rounded p-3 mt-2">
                  <div className="fw-bold">Rung 5 — External mock {MockProgress.mockCount(state.mockResults, "external") > 0 ? "✓" : ""}</div>
                  <div className="small text-muted">
                    Mock tests taken on a provider's site count too — log the score below and it feeds your readiness like an in-app mock.{" "}
                    {MockProgress.externalLadderStatus(state.mockResults)}
                  </div>
                  <button className="btn btn-outline-primary btn-sm mt-2" onClick={() => setView("training")}>
                    Compare training providers →
                  </button>
                </div>
              </div>

              {/* Rung 1 — drill */}
              <div className="card p-3 mb-3" ref={drillRef}>
                {biteReturn && (
                  <div className="mb-2 no-print">
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => { const id = biteReturn; setBiteReturn(null); setActiveBite(id); setBiteFlipped(false); setView("bites"); }}
                    >
                      ← Back to bite
                    </button>
                  </div>
                )}
                {pathReturn && (
                  <div className="mb-2 no-print">
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => { const id = pathReturn; setPathReturn(null); setPathLesson(id); setPathLessonFlipped(false); setPathStep(2); setView("paths"); }}
                    >
                      ← Back to lesson
                    </button>
                  </div>
                )}
                <div className="row g-3 align-items-end">
                  <div className="col-md-9">
                    <h3 className="h5 mb-1">
                      {drillMode === "review"
                        ? "Review drill — spaced repetition"
                        : drillMode === "weakness"
                          ? `Weakness drill — ${cfg.sections.find((t) => t.id === drillTopic)?.name ?? ""}`
                          : drillMode === "notebook"
                            ? "Notebook drill — your mistakes"
                            : "Rung 1 — Topic drill"}
                    </h3>
                    <p className="small text-muted mb-0">
                      {drillMode === "review"
                        ? "Questions due for their spaced re-test, weakest area first. Answer one right and it moves to its next review date; miss it and it comes back tomorrow."
                        : drillMode === "weakness"
                          ? "The questions you missed in this section, weakest first. Answer one right and it moves to its next review date; miss it and it stays on the weak list."
                          : drillMode === "notebook"
                            ? "The questions you missed from the mistake notebook, most persistent first. Answer one right and it moves to its next review date; miss it and it stays in the notebook."
                            : `5 questions on one ${cfg.sectionLabel.toLowerCase()}, untimed. Pass at ${DRILL_PASS}% to unlock the mixed set.`}
                    </p>
                  </div>
                  {/* The section select is full-width: at 1440px the
                      col-md-4 it used to sit in was 362px wide while
                      the Databricks name needs 449px, so it truncated
                      to "...Python and SQ" (Dec 5 UAT). A native select
                      cannot wrap, so below md — where even full width
                      cannot hold the 55-char name — the selected
                      section's full name also renders as a wrapping
                      muted line, the same pattern the lesson header
                      uses for this name. */}
                  <div className="col-12">
                    <label className="form-label" htmlFor="drill-topic">{cfg.sectionLabel}</label>
                    <select id="drill-topic" className="form-select" value={drillTopic} onChange={(e) => { setDrillTopic(e.target.value); setDrillMode("topic"); }}>
                      {cfg.sections.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}{state.drill[t.id]?.passed ? " ✓ passed" : state.drill[t.id] ? ` (best ${state.drill[t.id].best}%)` : ""}
                        </option>
                      ))}
                    </select>
                    <small className="text-muted d-block d-md-none mt-1">
                      {cfg.sectionLabel}: {cfg.sections.find((t) => t.id === drillTopic)?.name ?? ""}
                    </small>
                    {exam === "cpa" && (
                      <small className="text-muted d-block mt-1">Drills cover all 6 sections; you take 4 on exam day (3 Core + your Discipline).</small>
                    )}
                    {drillMode === "topic" ? (
                      <>
                        <small className="text-muted d-block mt-1">
                          Mastery: {masterySummary(drillTopic)}
                        </small>
                        {masteryByTopic[drillTopic]?.measured ? (
                          <small className="text-muted d-block mt-1">
                            Adaptive drill — starts at {ADAPTIVE_LEVEL_LABELS[startLevel(masteryByTopic[drillTopic].pct)]} from {masteryByTopic[drillTopic].pct}% mastery. Two right in a row steps up, a miss steps down.
                          </small>
                        ) : (
                          <small className="text-muted d-block mt-1">
                            Answer 5 questions first — once mastery is measured, drills adapt to your level.
                          </small>
                        )}
                      </>
                    ) : drillMode === "weakness" ? (
                      <small className="text-muted d-block mt-1">
                        Weakness drill: {weaknessByTopic[drillTopic]?.missed.length ?? 0} missed in{" "}
                        {cfg.sections.find((t) => t.id === drillTopic)?.name} — pick a {cfg.sectionLabel.toLowerCase()} above to switch back to a topic drill.
                      </small>
                    ) : drillMode === "notebook" ? (
                      <small className="text-muted d-block mt-1">
                        Notebook drill: {notebookSum.total} mistake{notebookSum.total === 1 ? "" : "s"} in the notebook — pick a {cfg.sectionLabel.toLowerCase()} above to switch back to a topic drill.
                      </small>
                    ) : (
                      <small className="text-muted d-block mt-1">
                        Due now: {reviewInfo.counts.due} question{reviewInfo.counts.due === 1 ? "" : "s"} — pick a {cfg.sectionLabel.toLowerCase()} above to switch back to a topic drill.
                      </small>
                    )}
                  </div>
                  <div className="col-md-3">
                    <button className="btn btn-primary w-100" onClick={startDrill}>{drillMode === "review" ? "▶ Start review drill" : drillMode === "weakness" ? "▶ Start weakness drill" : drillMode === "notebook" ? "▶ Start notebook drill" : "▶ Start drill"}</button>
                  </div>
                </div>
                {drillQs && (
                  <div className="mt-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                      <span className="small text-muted">Drill in progress — only these {drillQs.length} question{drillQs.length === 1 ? "" : "s"} are shown; the full question bank below is hidden until you exit the drill.</span>
                      <button className="btn btn-sm btn-outline-secondary no-print" onClick={() => { setDrillQs(null); setDrillDone(null); setAdaptive(null); setDrillAdaptivePath(null); }}>
                        ✕ Exit drill
                      </button>
                    </div>
                    {drillAllSeen && (
                      <div className="alert alert-warning py-2">
                        All questions in this section seen — reviewing weakest first.
                      </div>
                    )}
                    {adaptive ? (
                      <>
                        <div className="alert alert-info py-2">
                          Adaptive drill — {cfg.sections.find((t) => t.id === drillTopic)?.name} · Question {drillQs.length} of {ADAPTIVE_DRILL_SIZE} · Level: {ADAPTIVE_LEVEL_LABELS[adaptive.level]}
                          <span className="d-block small">Two right in a row steps up, a miss steps down. Answers lock as you go — you cannot go back to a question once you have moved on.</span>
                        </div>
                        {questionCard(drillQs[drillQs.length - 1], drillQs.length - 1, {
                          mode: "drill",
                          answers: drillAnswers,
                          onAnswer: (qid, oi) => {
                            setDrillAnswers((a) => ({ ...a, [qid]: oi }));
                          },
                        })}
                        {adaptiveStepPreview() && !drillDone && (
                          <div className="alert alert-warning py-2">{adaptiveStepPreview()}</div>
                        )}
                        {!drillDone && drillQs.length < ADAPTIVE_DRILL_SIZE && (
                          <button className="btn btn-primary" onClick={nextAdaptiveQuestion} disabled={!adaptiveCurrentAnswered()}>
                            Next question →
                          </button>
                        )}
                        {!drillDone && drillQs.length >= ADAPTIVE_DRILL_SIZE && (
                          <button className="btn btn-success" onClick={finishDrill} disabled={scoreSet(drillQs, drillAnswers, "drill").attempted < drillQs.length || drillUnscored > 0}>
                            Submit drill ({scoreSet(drillQs, drillAnswers, "drill").attempted}/{drillQs.length} answered{drillUnscored > 0 ? ` · ${drillUnscored} written answer${drillUnscored === 1 ? "" : "s"} still to self-score` : ""})
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        {drillQs.map((q, qi) =>
                          questionCard(q, qi, {
                            mode: "drill",
                            answers: drillAnswers,
                            onAnswer: (qid, oi) => {
                              setDrillAnswers((a) => ({ ...a, [qid]: oi }));
                            },
                          })
                        )}
                        {!drillDone && (
                          <button className="btn btn-success" onClick={finishDrill} disabled={scoreSet(drillQs, drillAnswers, "drill").attempted < drillQs.length || drillUnscored > 0}>
                            Submit drill ({scoreSet(drillQs, drillAnswers, "drill").attempted}/{drillQs.length} answered{drillUnscored > 0 ? ` · ${drillUnscored} written answer${drillUnscored === 1 ? "" : "s"} still to self-score` : ""})
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
                {drillDone && drillQs && (
                  <div className="alert alert-info mt-3 mb-0">
                    Drill result: {drillDone.score}/{drillDone.total} ({drillDone.pct}%) —{" "}
                    {drillMode === "weakness"
                      ? drillDone.score === drillDone.total
                        ? "all of them right ✓ — nothing missed left in this area."
                        : "the ones you missed stay on the weak list — drill them again."
                      : drillMode === "notebook"
                        ? drillDone.score === drillDone.total
                          ? "all of them right ✓ — the notebook is clear for these questions."
                          : "the ones you missed stay in the notebook — review them again."
                        : drillDone.pct >= DRILL_PASS
                          ? "passed ✓. The mixed set is unlocked."
                          : `below the ${DRILL_PASS}% pass mark. Review the explanations above and try again.`}
                    {drillStartMasteryRef.current && drillStartMasteryRef.current.topic === drillTopic && masteryByTopic[drillTopic] && (
                      <div className="mt-1 small">
                        {cfg.sections.find((t) => t.id === drillTopic)?.name} mastery: {drillStartMasteryRef.current.pct}% → {masteryByTopic[drillTopic].pct}% on {masteryByTopic[drillTopic].total} answers.
                      </div>
                    )}
                    {drillAdaptivePath && (
                      <div className="mt-1 small">
                        <strong>Difficulty path:</strong> {drillAdaptivePath.pathLine}
                        <span className="d-block">{drillAdaptivePath.meaning}</span>
                      </div>
                    )}
                    {drillMode === "review" && (
                      <div className="mt-1 small">
                        Re-tests passed: {scoreSet(drillQs, drillAnswers, "drill").score} of {drillQs.length} — those move to their next review date; any missed come back tomorrow.
                      </div>
                    )}
                    {drillMode === "weakness" && (
                      <div className="mt-1 small">
                        These were the questions you missed in {cfg.sections.find((t) => t.id === drillTopic)?.name} — right answers move to their next review date.
                      </div>
                    )}
                    {drillMode === "notebook" && (
                      <div className="mt-1 small">
                        These were questions from your mistake notebook — right answers move to their next review date; any you missed stay in the notebook.
                      </div>
                    )}
                    <div className="mt-2">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => { setDrillQs(null); setDrillDone(null); startDrill(); }}>Retry drill</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Rung 2 — mixed set */}
              <div className="card p-3 mb-3">
                <div className="row g-3 align-items-end">
                  <div className="col-md-8">
                    <h3 className="h5 mb-1">Rung 2 — Mixed set</h3>
                    <p className="small text-muted mb-0">20 questions across all {cfg.sectionsLabel}, untimed. Mixing {cfg.sectionsLabel} forces you to choose the method — that is the skill the exam tests. Pass at the {cfg.benchmarkName} to unlock the timed mock.</p>
                  </div>
                  <div className="col-md-4">
                    <button className="btn btn-primary w-100" onClick={startMixed} disabled={!ladderUnlocked.mixed}>
                      {ladderUnlocked.mixed ? "▶ Start mixed set (20)" : "🔒 Pass a topic drill first"}
                    </button>
                  </div>
                </div>
                {mixedQs && (
                  <div className="mt-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                      <span className="small text-muted">Mixed set in progress — only these 20 questions are shown; the full question bank below is hidden until you exit the set.</span>
                      <button className="btn btn-sm btn-outline-secondary no-print" onClick={() => { setMixedQs(null); setMixedDone(null); }}>
                        ✕ Exit mixed set
                      </button>
                    </div>
                    {mixedQs.map((q, qi) =>
                      questionCard(q, qi, {
                        mode: "mixed",
                        answers: mixedAnswers,
                        onAnswer: (qid, oi) => {
                          setMixedAnswers((a) => ({ ...a, [qid]: oi }));
                        },
                      })
                    )}
                    {!mixedDone && (
                      <button className="btn btn-success" onClick={finishMixed} disabled={scoreSet(mixedQs, mixedAnswers, "mixed").attempted < mixedQs.length || mixedUnscored > 0}>
                        Submit mixed set ({scoreSet(mixedQs, mixedAnswers, "mixed").attempted}/{mixedQs.length} answered{mixedUnscored > 0 ? ` · ${mixedUnscored} written answer${mixedUnscored === 1 ? "" : "s"} still to self-score` : ""})
                      </button>
                    )}
                  </div>
                )}
                {mixedDone && (
                  <div className="alert alert-info mt-3 mb-0">
                    Mixed set: {mixedDone.score}/{mixedDone.total} ({mixedDone.pct}%) — {mixedDone.pct >= MOCK_BENCHMARK ? "at or above the benchmark ✓. The timed mock is unlocked." : "below the benchmark — review the wrong answers above and try again."}
                    <div className="mt-2">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => { setMixedQs(null); setMixedDone(null); startMixed(); }}>Take another mixed set</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Rung 3 — timed mock */}
              <div className="card p-3 mb-3">
                <div className="row g-3 align-items-end">
                  <div className="col-md-8">
                    <h3 className="h5 mb-1">Rung 3 — Timed mock</h3>
                    <p className="small text-muted mb-0">
                      {cfg.mockPaceLabel} — {fmtClock(timedMockSeconds(exam))} on the clock, warnings at 5:00 and 1:00 with blanks counted, auto-submit at 0:00. Pause is allowed for practice (questions hide); a paused pass counts as taken but does not unlock Rung 4 or count toward readiness. Refresh resumes against the clock. Your accuracy so far: {practiceTotal > 0 ? `${practiceCorrect}/${practiceTotal} (${Math.round(practiceAcc * 100)}%)` : "none answered yet"}.
                    </p>
                  </div>
                  <div className="col-md-4">
                    <button className="btn btn-primary w-100" onClick={startMock} disabled={(!mockQs && !ladderUnlocked.timed) || (!!mockQs && !mockDone) || (attemptActive && attemptMeta?.mode !== "timed")}>
                      {ladderUnlocked.timed ? `▶ Start timed mock — 20 questions, ${fmtClock(timedMockSeconds(exam))}` : "🔒 Pass a mixed set first"}
                    </button>
                    <small className="text-muted d-block mt-1 text-center">Real pace: {TIMED_PACE_SECONDS[exam]} seconds per question.</small>
                  </div>
                </div>

                {mockQs && !mockDone && mockScoring && (
                  <div className="card p-3 mt-3 border-primary" data-testid="mock-scoring">
                    <h4 className="h6">Score your written answers — the clock has stopped</h4>
                    <p className="small text-muted">The model answer is visible now. Tick the key points your answer covered. Your answers themselves are locked.</p>
                    {mockQs.filter((q) => isFreeQ(q) && freeAttempted("mock", q)).map((q) =>
                      questionCard(q, mockQs.indexOf(q), {
                        mode: "mock", answers: mockAnswers,
                        onAnswer: (qid, oi) => setMockAnswers((a) => ({ ...a, [qid]: oi })),
                        allowReveal: true, locked: true,
                      })
                    )}
                    <button className="btn btn-success" onClick={() => finishMock({ scored: true })} disabled={unscoredAttemptedCount(mockQs, "mock") > 0}>
                      Finalize result{unscoredAttemptedCount(mockQs, "mock") > 0 ? ` — ${unscoredAttemptedCount(mockQs, "mock")} written answer(s) still to score` : ""}
                    </button>
                  </div>
                )}
                {mockQs && !mockDone && !mockScoring && (
                  <div className="card p-3 mt-3 border-primary">
                    <StickyTimerBar
                      label="Timed mock"
                      seconds={mockSeconds} total={mockTotal}
                      answered={answeredTotals(mockQs, mockAnswers, "mock").answered}
                      totalQuestions={mockQs.length}
                      announce={warningAnnounce}
                      submitLabel="Submit mock"
                      onSubmit={() => requestFinish("timed")}
                      paused={!!mockPaused}
                      onPause={pauseMock}
                      onResume={resumeMock}
                    />
                    <TimeAlmostUpWarning timed seconds={mockPaused ? 0 : mockSeconds} total={mockTotal} blanks={answeredTotals(mockQs, mockAnswers, "mock").blanks} />
                    {mockPaused ? (
                      <div className="text-center py-4" data-testid="mock-paused-card">
                        <h4 className="h5">⏸ Timed mock paused — {fmtClock(mockSeconds)} left</h4>
                        <p className="small text-muted">Questions are hidden while paused, and view switching, exam switching and Genie are blocked — pause is a break, not study time. This attempt will be flagged paused: it counts as taken, but only an unpaused pass unlocks Rung 4 or counts toward readiness.</p>
                        <button className="btn btn-primary" onClick={resumeMock}>Resume mock</button>
                      </div>
                    ) : (
                      <>
                        {mockQs.map((q, qi) =>
                          questionCard(q, qi, {
                            mode: "mock",
                            answers: mockAnswers,
                            onAnswer: (qid, oi) => { recordFirstAnswer(`mock:${qid}`, `Q${qi + 1}`, syllabusTopicName(q)); setMockAnswers((a) => ({ ...a, [qid]: oi })); },
                            allowReveal: false,
                          })
                        )}
                        <button className="btn btn-success mt-3" onClick={() => requestFinish("timed")}>Submit mock</button>
                      </>
                    )}
                  </div>
                )}

                {mockDone && (
                  <div className="card p-3 mt-3 border-success">
                    <h3 className="h5">Mock result — {mockDone.score}/{mockDone.total} ({mockDone.pct}%)</h3>
                    <p className="mb-2">
                      {mockDone.pct >= MOCK_BENCHMARK
                        ? `At or above the ${cfg.benchmarkName} — strong work. Keep it up and aim to repeat it.`
                        : `Below the ${cfg.benchmarkName} — that is what practice is for. Review the wrong answers below, then drill those ${cfg.sectionsLabel}.`}
                    </p>
                    <small className="text-muted d-block mb-2">{cfg.benchmarkNote}</small>
                    <p className="small mb-2">{mockDone.paused ? "Paused attempt — counts as taken; only an unpaused pass unlocks Rung 4 or counts toward readiness. " : ""}{mockDone.autoSubmitted ? "Auto-submitted when the clock expired. " : ""}{mockDone.timeUsedSeconds !== undefined ? `Time used ${fmtClock(mockDone.timeUsedSeconds)} of ${fmtClock(mockTotal)}. ` : ""}{mockDone.slowestGaps && mockDone.slowestGaps.length > 0 ? `Longest gaps before answering: ${mockDone.slowestGaps.map((g) => `${g.label} (${g.topic}) ${fmtClock(g.gapSeconds)}`).join(" · ")}.` : ""}</p>
                    <div className="d-flex flex-wrap gap-2">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setMockReview((r) => !r)}>
                        {mockReview ? "Hide" : "Review wrong answers"}
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => { setMockQs(null); setMockDone(null); startMock(); }}
                      >
                        Take another mock
                      </button>
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => { setMockQs(null); setMockDone(null); }}>
                        Back to practice
                      </button>
                    </div>
                    {mockDone && mockQs && mockQs.some((q) => isFreeQ(q)) && (
                      <div className="mt-3">
                        <h4 className="h6">Your written answers</h4>
                        <p className="small text-muted mb-2">Written answers are self-scored — your text, the model answer and your score are kept here after submit.</p>
                        {mockQs.filter((q) => isFreeQ(q)).map((q) =>
                          questionCard(q, mockQs.indexOf(q), {
                            mode: "mock",
                            answers: mockAnswers,
                            onAnswer: (qid, oi) => setMockAnswers((a) => ({ ...a, [qid]: oi })),
                          })
                        )}
                      </div>
                    )}
                    {mockReview && mockQs && (
                      <div className="mt-3">
                        {renderWrongReview(mockQs, mockAnswers, "mock")}
                      </div>
                    )}
                    <p className="small text-muted mt-3 mb-0">
                      Mock history: {state.mockResults.map((m) => `${m.kind === "timed" ? "Timed mock" : m.kind === "mixed" ? "Mixed set" : m.kind === "external" ? `External mock${m.provider ? ` (${m.provider})` : ""}` : m.simulation ? `Exam simulation${m.paceVersion === 2 ? "" : " (pre-equalisation pace)"}` : `Full mock${m.paceVersion === 2 ? "" : " (pre-equalisation pace)"}`} ${m.date} ${m.score}/${m.total} (${m.pct}%)${resultExtras(m)}`).join(" · ")}
                    </p>
                  </div>
                )}
              </div>

              {/* Rung 4 — full mock */}
              <div className="card p-3 mb-3">
                <div className="row g-3 align-items-end">
                  <div className="col-md-8">
                    <h3 className="h5 mb-1">Rung 4 — {fullCopy.journeyName}</h3>
                    <p className="small text-muted mb-0">
                      {fullCopy.note}
                    </p>
                    <p className="small text-muted mb-0 mt-1">
                      No pause — the wall clock keeps running if you switch views, background the tab or refresh (refresh resumes against the deadline; expiry while away auto-submits). Warnings name blanks remaining. Both strict modes now run the same real per-question pace: the Full mock rehearses format and coverage incl. written checks; the Exam simulation below is the MCQ-only exam-day predictor. Results sat before pace equalisation stay in your history, labelled pre-equalisation pace, and stop setting your best once you sit an equalised attempt.
                    </p>
                  </div>
                  <div className="col-md-4">
                    {exam === "cpa" && (
                      <select className="form-select mb-2" value={fullSection} onChange={(e) => setFullSection(e.target.value)} aria-label="Section for full mock">
                        {cfg.sections.map((s) => (
                          <option key={s.id} value={s.id}>{s.short} — {s.name}</option>
                        ))}
                      </select>
                    )}
                    <button className="btn btn-primary w-100" onClick={startFull} disabled={!ladderUnlocked.full || (!!fullQs && !fullDone) || (attemptActive && attemptMeta?.mode !== "full")}>
                      {ladderUnlocked.full ? "▶ Start full mock" : "🔒 Pass a timed mock first"}
                    </button>
                  </div>
                </div>
                {fullQs && !fullDone && fullScoring && (
                  <div className="card p-3 mt-3 border-primary" data-testid="full-scoring">
                    <h4 className="h6">Score your written answers — the clock has stopped</h4>
                    <p className="small text-muted">The model answer is visible now. Tick the key points your answer covered. Your answers themselves are locked.{exam === "cfa" && fullSession === 1 ? " Scoring time does not extend the break — Session 2 starts on its deadline." : ""}</p>
                    {(fullSessionQs ?? []).filter((q) => isFreeQ(q) && freeAttempted("full", q)).map((q) =>
                      questionCard(q, fullQs.indexOf(q), {
                        mode: "full", answers: fullAnswers,
                        onAnswer: (qid, oi) => setFullAnswers((a) => ({ ...a, [String(qid)]: oi })),
                        allowReveal: true, locked: true,
                      })
                    )}
                    <button className="btn btn-success" disabled={unscoredAttemptedCount(fullSessionQs ?? [], "full") > 0}
                      onClick={() => { if (exam === "cfa" && fullSession === 1) advanceFullAfterSession1(); else finishFullSession({ scored: true }); }}>
                      {exam === "cfa" && fullSession === 1 ? "Finalize Session 1 — start break" : "Finalize result"}
                      {unscoredAttemptedCount(fullSessionQs ?? [], "full") > 0 ? ` — ${unscoredAttemptedCount(fullSessionQs ?? [], "full")} written answer(s) still to score` : ""}
                    </button>
                  </div>
                )}
                {fullQs && !fullDone && fullBreakSeconds !== null && (
                  <div className="card p-3 mt-3 border-primary text-center" data-testid="full-break">
                    <h4 className="h5">☕ Break — Session 1 is closed</h4>
                    <p className="fs-4 fw-bold mb-1">Session 2 starts in {fmtClock(fullBreakSeconds)}</p>
                    <p className="small text-muted">Eat, drink water, and reset. Session 2 starts automatically when the break ends — refreshing resumes against the break deadline, and returning after the Session 2 deadline auto-submits Session 2.</p>
                    <button className="btn btn-primary" onClick={() => startFullSession2(true)}>End break early — start Session 2</button>
                  </div>
                )}
                {fullQs && !fullDone && !fullScoring && fullBreakSeconds === null && (
                  <div className="card p-3 mt-3 border-primary">
                    <StickyTimerBar
                      label={exam === "cfa" ? `Full mock — Session ${fullSession} of 2` : `Full mock — ${cfg.short}`}
                      seconds={fullSeconds} total={fullTotal}
                      answered={answeredTotals(fullSessionQs ?? [], fullAnswers, "full", exam === "cpa" ? cfg.tbs.find((t) => t.section === fullSection) : null).answered}
                      totalQuestions={answeredTotals(fullSessionQs ?? [], fullAnswers, "full", exam === "cpa" ? cfg.tbs.find((t) => t.section === fullSection) : null).total}
                      announce={warningAnnounce}
                      submitLabel={exam === "cfa" && fullSession === 1 ? "Finish Session 1" : "Submit full mock"}
                      onSubmit={() => requestFinish("full")}
                    />
                    <TimeAlmostUpWarning seconds={fullSeconds} total={fullTotal} blanks={answeredTotals(fullSessionQs ?? [], fullAnswers, "full", exam === "cpa" ? cfg.tbs.find((t) => t.section === fullSection) : null).blanks} />
                    <p className="small text-muted mt-2 mb-0">No pause — the clock keeps running if you switch views or background the tab. Answers stay hidden until the clock stops; written answers are scored afterwards.</p>
                    {exam === "cfa" ? (
                      fullQs.slice((fullSession - 1) * 25, fullSession * 25).map((q, qi) =>
                        questionCard(q, (fullSession - 1) * 25 + qi, {
                          mode: "full",
                          answers: fullAnswers,
                          onAnswer: (qid, oi) => { recordFirstAnswer(`full:${qid}`, `Q${qid}`, syllabusTopicName(q)); setFullAnswers((a) => ({ ...a, [String(qid)]: oi })); },
                          allowReveal: false,
                        })
                      )
                    ) : (
                      <div>
                        {fullQs.map((q, qi) =>
                          questionCard(q, qi, {
                            mode: "full",
                            answers: fullAnswers,
                            onAnswer: (qid, oi) => { recordFirstAnswer(`full:${qid}`, `Q${qid}`, syllabusTopicName(q)); setFullAnswers((a) => ({ ...a, [String(qid)]: oi })); },
                            allowReveal: false,
                          })
                        )}
                        {(() => {
                          const tbs = cfg.tbs.find((t) => t.section === fullSection);
                          if (!tbs) return null;
                          return (
                            <div className="border rounded p-3 mb-3">
                              <p className="fw-bold mb-1">Task-based simulation — {tbs.title}</p>
                              <p className="small">{tbs.exhibit}</p>
                              {tbs.parts.map((p, pi) => (
                                <div key={pi} className="border rounded p-3 mb-2">
                                  <p className="mb-2"><strong>Part {pi + 1}.</strong> {p.q}</p>
                                  <div className="d-grid gap-2">
                                    {p.options.map((opt, oi) => (
                                      <button
                                        key={oi}
                                        className={`btn text-start ${fullAnswers[`tbs-${tbs.id}-${pi}`] === oi ? "btn-primary" : "btn-outline-secondary"}`}
                                        onClick={() => { recordFirstAnswer(`full:tbs-${pi}`, `TBS part ${pi + 1}`, "Task-based simulation"); setFullAnswers((a) => ({ ...a, [`tbs-${tbs.id}-${pi}`]: oi })); }}
                                      >
                                        {String.fromCharCode(65 + oi)}. {opt}
                                      </button>
                                    ))}
                                  </div>
                                  {fullDone && (
                                    <div className="alert alert-info mt-2 mb-0 small"><strong>Explanation:</strong> {p.explanation}</div>
                                  )}
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    )}
                    <button className="btn btn-success mt-2" onClick={() => requestFinish("full")}>{exam === "cfa" && fullSession === 1 ? "Finish Session 1" : "Submit full mock"} ({answeredTotals(fullSessionQs ?? [], fullAnswers, "full", exam === "cpa" ? cfg.tbs.find((t) => t.section === fullSection) : null).answered}/{answeredTotals(fullSessionQs ?? [], fullAnswers, "full", exam === "cpa" ? cfg.tbs.find((t) => t.section === fullSection) : null).total} answered)</button>
                  </div>
                )}
                {fullDone && (
                  <div className="alert alert-info mt-3 mb-0">
                    Full mock: {fullDone.score}/{fullDone.total} ({fullDone.pct}%){resultExtras(fullDone)} — {fullDone.pct >= MOCK_BENCHMARK ? `at or above the ${cfg.benchmarkName}. Exam-day ready.` : "below the benchmark — review every wrong answer; that is where the score improves."}
                    {fullDone.slowestGaps && fullDone.slowestGaps.length > 0 && <div className="small mt-1">Longest gaps before answering: {fullDone.slowestGaps.map((g) => `${g.label} (${g.topic}) ${fmtClock(g.gapSeconds)}`).join(" · ")}.</div>}
                    <div className="mt-2">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => { setFullQs(null); setFullDone(null); startFull(); }}>Take another full mock</button>
                    </div>
                  </div>
                )}
                {fullDone && fullQs && (
                  <div className="card p-3 mt-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                      <h4 className="h6 mb-0">Wrong answers — review</h4>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setFullReview((r) => !r)}>
                        {fullReview ? "Hide" : "Show"}
                      </button>
                    </div>
                    {fullReview && (
                      <div className="mt-3">
                        {renderWrongReview(exam === "cfa" ? fullQs.slice(0, CFA_FULL_MOCK_SIZE) : fullQs, fullAnswers, "full")}
                        {exam === "cpa" && (() => {
                          const tbs = cfg.tbs.find((t) => t.section === fullSection);
                          if (!tbs) return null;
                          const wrongParts = tbs.parts.map((p, i) => ({ p, i })).filter(({ p, i }) => fullAnswers[`tbs-${tbs.id}-${i}`] !== p.answer);
                          if (wrongParts.length === 0) return null;
                          return wrongParts.map(({ p, i }) => (
                            <div key={`tbs-${i}`} className="border rounded p-3 mb-2">
                              <p className="mb-1"><strong>Task-based simulation — Part {i + 1}:</strong> {p.q}</p>
                              <p className="mb-1 text-danger">Your answer: {fullAnswers[`tbs-${tbs.id}-${i}`] !== undefined ? p.options[fullAnswers[`tbs-${tbs.id}-${i}`]] : "No answer"}</p>
                              <p className="mb-1 text-success">Correct answer: {p.options[p.answer]}</p>
                              <p className="mb-0 small">{p.explanation}</p>
                            </div>
                          ));
                        })()}
                      </div>
                    )}
                  </div>
                )}
                {fullDone && fullQs && fullQs.some((q) => isFreeQ(q)) && (
                  <div className="card p-3 mt-3">
                    <h4 className="h6">Your written answers</h4>
                    <p className="small text-muted mb-2">Written answers are self-scored — your text, the model answer and your score are kept here after submit.</p>
                    {fullQs.filter((q) => isFreeQ(q)).map((q) =>
                      questionCard(q, fullQs.indexOf(q), {
                        mode: "full",
                        answers: fullAnswers,
                        onAnswer: (qid, oi) => setFullAnswers((a) => ({ ...a, [String(qid)]: oi })),
                      })
                    )}
                  </div>
                )}
              </div>

              {/* Exam simulation — Priority 6: the full mock sat under exam conditions */}
              <div className="card p-3 mb-3">
                <div className="row g-3 align-items-end">
                  <div className="col-md-8">
                    <h3 className="h5 mb-1">Exam simulation — under real exam conditions</h3>
                    <p className="small text-muted mb-0">{simDetail}</p>
                    <p className="small text-muted mb-0">{simHonesty}</p>
                  </div>
                  <div className="col-md-4">
                    {exam === "cpa" && (
                      <select className="form-select mb-2" value={simSection} onChange={(e) => setSimSection(e.target.value)} aria-label="Section for exam simulation" disabled={!!simQs && !simDone}>
                        {cfg.sections.map((s) => (
                          <option key={s.id} value={s.id}>{s.short} — {s.name}</option>
                        ))}
                      </select>
                    )}
                    {!simQs && !simIntro && (
                      <button className="btn btn-primary w-100" onClick={() => setSimIntro(true)} disabled={!ladderUnlocked.full || (attemptActive && attemptMeta?.mode !== "sim")}>
                        {ladderUnlocked.full ? "▶ Start exam simulation" : "🔒 Pass a timed mock first"}
                      </button>
                    )}
                  </div>
                </div>
                {simIntro && !simQs && (
                  <div className="card p-3 mt-3 border-primary">
                    <h4 className="h6">Exam conditions — read before you begin</h4>
                    <ul className="small mb-3">
                      <li>The clock never pauses — not even if you switch views, background the tab or lock your phone. If you leave or refresh, the clock keeps running and you resume against the deadline; if it expires while you are away, the simulation auto-submits on return. Warnings at 30/10/5/1 minutes (shorter sessions: 10/5/1) name how many questions are still blank.</li>
                      <li>No hints, no difficulty labels, and no answers until the clock stops.</li>
                      {exam === "cfa" && <li>Two sessions with a 30-minute break between them. Session 2 starts when the break ends — or sooner if you end the break early. Scoring Session 1 written answers does not extend the break, and returning after the Session 2 deadline auto-submits Session 2. Once Session 2 starts you cannot go back to Session 1.</li>}
                      {exam === "cpa" && <li>Written answers are scored after the clock stops, against the model answers.</li>}
                      <li>Your result counts as a full mock in readiness and mock history.</li>
                    </ul>
                    <div className="d-flex gap-2 flex-wrap">
                      <button className="btn btn-primary" onClick={startSimulation}>{exam === "cfa" ? "▶ Begin Session 1" : "▶ Begin simulation"}</button>
                      <button className="btn btn-outline-secondary" onClick={() => setSimIntro(false)}>Cancel</button>
                    </div>
                  </div>
                )}
                {simQs && !simDone && simBreakSeconds === null && !simScoring && (
                  <div className="card p-3 mt-3 border-primary">
                    <StickyTimerBar
                      label={exam === "cfa" ? `Exam simulation — Session ${simSession} of 2` : `Exam simulation — ${cfg.short}`}
                      seconds={simSeconds} total={simSessionTotal}
                      answered={answeredTotals(simSessionQs ?? [], simAnswers, "sim", exam === "cpa" ? simTbs : null).answered}
                      totalQuestions={answeredTotals(simSessionQs ?? [], simAnswers, "sim", exam === "cpa" ? simTbs : null).total}
                      announce={warningAnnounce}
                      submitLabel={exam === "cfa" && simSession === 1 ? "Finish Session 1" : "Submit simulation"}
                      onSubmit={() => requestFinish("sim")}
                    />
                    <TimeAlmostUpWarning seconds={simSeconds} total={simSessionTotal} blanks={answeredTotals(simSessionQs ?? [], simAnswers, "sim", exam === "cpa" ? simTbs : null).blanks} />
                    <p className="small text-muted mt-2 mb-0">The clock keeps running — there is no pause button, and refresh resumes against the deadline. Answers stay hidden until the clock stops.</p>
                    {(simSessionQs ?? []).map((q, qi) =>
                      questionCard(q, (simPresentedQs ?? []).indexOf(q), {
                        mode: "sim",
                        answers: simAnswers,
                        onAnswer: (qid, oi) => { recordFirstAnswer(`sim:${qid}`, `Q${qid}`, syllabusTopicName(q)); setSimAnswers((a) => ({ ...a, [String(qid)]: oi })); },
                        allowReveal: false,
                      })
                    )}
                    {exam === "cpa" && simTbs && (
                      <div className="border rounded p-3 mb-3">
                        <p className="fw-bold mb-1">Task-based simulation — {simTbs.title}</p>
                        <p className="small">{simTbs.exhibit}</p>
                        {simTbs.parts.map((p, pi) => (
                          <div key={pi} className="border rounded p-3 mb-2">
                            <p className="mb-2"><strong>Part {pi + 1}.</strong> {p.q}</p>
                            <div className="d-grid gap-2">
                              {p.options.map((opt, oi) => (
                                <button
                                  key={oi}
                                  className={`btn text-start ${simAnswers[`tbs-${simTbs.id}-${pi}`] === oi ? "btn-primary" : "btn-outline-secondary"}`}
                                  onClick={() => { recordFirstAnswer(`sim:tbs-${pi}`, `TBS part ${pi + 1}`, "Task-based simulation"); setSimAnswers((a) => ({ ...a, [`tbs-${simTbs.id}-${pi}`]: oi })); }}
                                >
                                  {String.fromCharCode(65 + oi)}. {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <button className="btn btn-success mt-2" onClick={() => requestFinish("sim")}>{exam === "cfa" && simSession === 1 ? "Finish Session 1" : "Submit simulation"} ({answeredTotals(simSessionQs ?? [], simAnswers, "sim", exam === "cpa" ? simTbs : null).answered}/{answeredTotals(simSessionQs ?? [], simAnswers, "sim", exam === "cpa" ? simTbs : null).total} answered)</button>
                  </div>
                )}
                {simQs && !simDone && simScoring && (
                  <div className="card p-3 mt-3 border-primary">
                    <h4 className="h6">Score your written answers — the clock has stopped</h4>
                    <p className="small text-muted">The model answer is visible now. Tick the key points your answer covered for each question. The session is finalised only when every written answer is scored — your answers themselves are locked.</p>
                    {simSessionFreeQs.filter((q) => freeAttempted("sim", q)).map((q) =>
                      questionCard(q, (simPresentedQs ?? []).indexOf(q), {
                        mode: "sim",
                        answers: simAnswers,
                        onAnswer: (qid, oi) => setSimAnswers((a) => ({ ...a, [String(qid)]: oi })),
                        allowReveal: true,
                        locked: true,
                      })
                    )}
                    <button className="btn btn-success" onClick={() => advanceAfterSimSession(simSessionTimes, simSessionCounts)} disabled={unscoredAttemptedCount(simSessionQs ?? [], "sim") > 0}>
                      {exam === "cfa" && simSession === 1 ? "Finalize Session 1" : "Finalize result"}
                      {unscoredAttemptedCount(simSessionQs ?? [], "sim") > 0 ? ` — ${unscoredAttemptedCount(simSessionQs ?? [], "sim")} written answer(s) still to score` : ""}
                    </button>
                  </div>
                )}
                {simQs && !simDone && simBreakSeconds !== null && (
                  <div className="card p-3 mt-3 border-primary text-center">
                    <h4 className="h5">☕ Break — Session 1 is closed</h4>
                    <p className="fs-4 fw-bold mb-1">Session 2 starts in {fmtClock(simBreakSeconds)}</p>
                    <p className="small text-muted">Eat, drink water, and reset — not to cram. Session 2 starts automatically when the break ends; refreshing resumes against the break deadline, and returning after the Session 2 deadline auto-submits Session 2.</p>
                    <button className="btn btn-primary" onClick={() => startSimSession2(true)}>End break early — start Session 2</button>
                  </div>
                )}
                {simDone && simReport && (
                  <div className="card p-3 mt-3">
                    <h4 className="h6 mb-2">Exam simulation — your result</h4>
                    <p className="mb-2"><strong>{simReport.verdictLine}</strong>{resultExtras(simDone)}</p>
                    {simDone.slowestGaps && simDone.slowestGaps.length > 0 && <p className="small mb-2">Longest gaps before answering: {simDone.slowestGaps.map((g) => `${g.label} (${g.topic}) ${fmtClock(g.gapSeconds)}`).join(" · ")}.</p>}
                    <div className="table-responsive">
                      <table className="table table-sm mb-2">
                        <thead><tr><th>Session</th><th>Questions</th><th>Answered</th><th>Time used</th><th>Pace</th></tr></thead>
                        <tbody>
                          {simReport.sessions.map((s) => (
                            <tr key={s.index}>
                              <td>Session {s.index}</td>
                              <td>{s.questions}</td>
                              <td>{s.answered}</td>
                              <td>{fmtClock(s.timeUsedSeconds)}</td>
                              <td>{s.pace.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {simReport.weakest.length > 0 && (
                      <div className="mb-2">
                        <strong className="small">Weakest in this simulation:</strong>
                        <ul className="small mb-0">
                          {simReport.weakest.slice(0, 3).map((t) => (
                            <li key={t.topicId}>{t.topicName} — {t.pct}% ({t.correct} of {t.total} right)</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div>
                      <strong className="small">What to do next:</strong>
                      <ul className="small mb-0">
                        {simReport.nextSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-2">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => { setSimQs(null); setSimDone(null); setSimReport(null); startSimulation(); }}>Take another simulation</button>
                    </div>
                  </div>
                )}
                {simDone && simQs && (
                  <div className="card p-3 mt-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                      <h4 className="h6 mb-0">Wrong answers — review</h4>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setSimReview((r) => !r)}>
                        {simReview ? "Hide" : "Show"}
                      </button>
                    </div>
                    {simReview && (
                      <div className="mt-3">
                        {renderWrongReview(simPresentedQs ?? [], simAnswers, "sim")}
                        {exam === "cpa" && simTbs && (() => {
                          const wrongParts = simTbs.parts.map((p, i) => ({ p, i })).filter(({ p, i }) => simAnswers[`tbs-${simTbs.id}-${i}`] !== p.answer);
                          if (wrongParts.length === 0) return null;
                          return wrongParts.map(({ p, i }) => (
                            <div key={`tbs-${i}`} className="border rounded p-3 mb-2">
                              <p className="mb-1"><strong>Task-based simulation — Part {i + 1}:</strong> {p.q}</p>
                              <p className="mb-1 text-danger">Your answer: {simAnswers[`tbs-${simTbs.id}-${i}`] !== undefined ? p.options[simAnswers[`tbs-${simTbs.id}-${i}`]] : "No answer"}</p>
                              <p className="mb-1 text-success">Correct answer: {p.options[p.answer]}</p>
                              <p className="mb-0 small">{p.explanation}</p>
                            </div>
                          ));
                        })()}
                      </div>
                    )}
                  </div>
                )}
                {simDone && simQs && simQs.some((q) => isFreeQ(q)) && (
                  <div className="card p-3 mt-3">
                    <h4 className="h6">Your written answers</h4>
                    <p className="small text-muted mb-2">Written answers are self-scored — your text, the model answer and your score are kept here after submit.</p>
                    {simQs.filter((q) => isFreeQ(q)).map((q) =>
                      questionCard(q, simQs.indexOf(q), {
                        mode: "sim",
                        answers: simAnswers,
                        onAnswer: (qid, oi) => setSimAnswers((a) => ({ ...a, [String(qid)]: oi })),
                      })
                    )}
                  </div>
                )}
              </div>

              {/* External mocks — scores from a provider's own site */}
              <div className="card p-3 mb-3">
                <h3 className="h5 mb-1">External mocks — taken on a provider's site</h3>
                <p className="small text-muted mb-3">
                  Mock tests taken on a provider's own site count here too — log the score you got on their site. External mocks feed your readiness the same way in-app mocks do, and they are always labelled External.
                </p>
                <div className="row g-2 align-items-end">
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="ext-provider">Provider / site</label>
                    <select id="ext-provider" className="form-select" value={extProvider || extProviderOptions[0] || "Other"} onChange={(e) => setExtProvider(e.target.value)}>
                      {extProviderOptions.map((name) => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="ext-score">Score (%)</label>
                    <input id="ext-score" type="number" min="0" max="100" className="form-control" value={extScore} onChange={(e) => setExtScore(e.target.value)} placeholder="e.g. 72" />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" htmlFor="ext-date">Date</label>
                    <input id="ext-date" type="date" className="form-control" value={extDate} onChange={(e) => setExtDate(e.target.value)} />
                  </div>
                  <div className="col-md-2">
                    <button className="btn btn-primary w-100" onClick={logExternalMock}>Log mock</button>
                  </div>
                </div>
                {externalMocks.length > 0 && (
                  <div className="mt-3">
                    {externalMocks.map((m, i) => (
                      <div key={`${m.date}-${i}`} className="d-flex justify-content-between align-items-center border rounded p-2 mb-1 gap-2">
                        <span className="small">
                          <span className="badge text-bg-warning me-2">External</span>
                          {m.provider ?? "Other"} · {m.date} · <strong>{m.pct}%</strong>
                        </span>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => removeExternalMock(i)} aria-label={`Remove external mock ${m.provider} ${m.date}`}>
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <button className="btn btn-outline-primary btn-sm mt-2" onClick={() => setView("training")}>
                  Compare training providers →
                </button>
              </div>

              {/* TBS practice — CPA only */}
              {exam === "cpa" && (
                <div className="card p-3 mb-3">
                  <h3 className="h5 mb-1">Task-based simulation practice</h3>
                  <p className="small text-muted mb-3">
                    Simulations are 50% of your score (40% in ISC) — TBS practice is not optional. Each task gives you an exhibit, then 3 parts to work through, with full explanations.
                  </p>
                  <div className="row g-2">
                    {cfg.tbs.map((t) => (
                      <div key={t.id} className="col-md-6">
                        <div className="border rounded p-3 h-100">
                          <div className="fw-bold">{t.sectionName} — {t.title}</div>
                          <div className="small text-muted">{t.parts.length} parts · {state.tbs[String(t.id)] !== undefined ? `Best ${state.tbs[String(t.id)]}%` : "Not attempted"}</div>
                          <button className="btn btn-sm btn-outline-primary mt-2" onClick={() => { setActiveTbs(t); setTbsAnswers({}); setTbsDone(null); }}>
                            {activeTbs?.id === t.id ? "Open again →" : "Open task →"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {activeTbs && (
                    <div className="border rounded p-3 mt-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <h4 className="h6">{activeTbs.sectionName} — {activeTbs.title}</h4>
                        <button className="btn btn-sm btn-outline-secondary" onClick={() => { setActiveTbs(null); setTbsDone(null); }}>Close ✕</button>
                      </div>
                      <p className="small"><strong>Exhibit:</strong> {activeTbs.exhibit}</p>
                      {activeTbs.parts.map((p, pi) => {
                        const sel = tbsAnswers[pi];
                        const show = tbsDone !== null;
                        return (
                          <div key={pi} className="border rounded p-3 mb-2">
                            <p className="mb-2"><strong>Part {pi + 1}.</strong> {p.q}</p>
                            <div className="d-grid gap-2">
                              {p.options.map((opt, oi) => {
                                const cls = show
                                  ? p.answer === oi
                                    ? "btn-success"
                                    : sel === oi
                                      ? "btn-danger"
                                      : "btn-outline-secondary"
                                  : sel === oi
                                    ? "btn-primary"
                                    : "btn-outline-secondary";
                                return (
                                  <button key={oi} className={`btn text-start ${cls}`} disabled={show} onClick={() => setTbsAnswers((a) => ({ ...a, [pi]: oi }))}>
                                    {String.fromCharCode(65 + oi)}. {opt}
                                    {show && p.answer === oi ? " ✓" : ""}
                                    {show && sel === oi && p.answer !== oi ? " ✗" : ""}
                                  </button>
                                );
                              })}
                            </div>
                            {show && <div className="alert alert-info mt-2 mb-0 small"><strong>Explanation:</strong> {p.explanation}</div>}
                          </div>
                        );
                      })}
                      {!tbsDone ? (
                        <button
                          className="btn btn-success"
                          disabled={Object.keys(tbsAnswers).length < activeTbs.parts.length}
                          onClick={() => {
                            let score = 0;
                            activeTbs.parts.forEach((p, i) => { if (tbsAnswers[i] === p.answer) score += 1; });
                            const pct = Math.round((score / activeTbs.parts.length) * 100);
                            const prev = state.tbs[String(activeTbs.id)];
                            update({ tbs: { ...state.tbs, [String(activeTbs.id)]: Math.max(prev ?? 0, pct) }, attemptsAnswered: state.attemptsAnswered + Object.keys(tbsAnswers).length });
                            setTbsDone({ score, total: activeTbs.parts.length, pct });
                            toast(pct === 100 ? "Perfect — all parts correct." : `TBS: ${score}/${activeTbs.parts.length} (${pct}%). Read the explanations below.`);
                          }}
                        >
                          Submit simulation ({Object.keys(tbsAnswers).length}/{activeTbs.parts.length} answered)
                        </button>
                      ) : (
                        <div className="alert alert-info mb-0">
                          Result: {tbsDone.score}/{tbsDone.total} ({tbsDone.pct}%).
                          <button className="btn btn-outline-primary btn-sm ms-2" onClick={() => { setTbsAnswers({}); setTbsDone(null); }}>Retry task</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Practice list */}
              <div className="card p-3 mb-3">
                <div className="row g-3 align-items-end">
                  <div className="col-md-6">
                    <h3 className="h5 mb-1">Practice questions</h3>
                    <p className="small text-muted mb-0">
                      {cfg.questions.length} original questions written for this app — not {cfg.practiceSourceName} questions. Each question is labelled with the official syllabus topic it tests ({cfg.syllabusLabel}).
                      Your accuracy so far: {practiceTotal > 0 ? `${practiceCorrect}/${practiceTotal} (${Math.round(practiceAcc * 100)}%)` : "none answered yet"}.
                    </p>
                  </div>
                  {/* Full-width for the same reason as #drill-topic
                      above: the Databricks section name needs 449px
                      and the col-md-6 it sat in truncated it at
                      narrower desktop widths and at 390px. Below md
                      the selected section's full name also renders as
                      a wrapping muted line. */}
                  <div className="col-12">
                    <label className="form-label" htmlFor="practice-topic">Filter by {cfg.sectionLabel.toLowerCase()}</label>
                    <select id="practice-topic" className="form-select" value={practiceTopic} onChange={(e) => setPracticeTopic(e.target.value)}>
                      <option value="all">All {cfg.sectionsLabel} ({cfg.questions.length})</option>
                      {cfg.sections.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                    {practiceTopic !== "all" && (
                      <small className="text-muted d-block d-md-none mt-1">
                        {cfg.sectionLabel}: {cfg.sections.find((t) => t.id === practiceTopic)?.name ?? ""}
                      </small>
                    )}
                  </div>
                </div>
              </div>
              {(drillQs || mixedQs) ? (
                <details className="card p-3 mb-3">
                  <summary style={{ cursor: "pointer" }}>
                    <strong>Full question bank ({cfg.questions.length} questions)</strong> — hidden while the {drillQs ? "drill" : "mixed set"} runs. Click to open it anyway.
                  </summary>
                  <div className="mt-3">
                    {practiceList.map((q, qi) =>
                      questionCard(q, qi, {
                        mode: "practice",
                        answers: selected,
                        onAnswer: (qid, oi) => answerPractice(qid, oi, cfg.questions.find((x) => x.id === qid)?.answer === oi),
                      })
                    )}
                  </div>
                </details>
              ) : (
                practiceList.map((q, qi) =>
                  questionCard(q, qi, {
                    mode: "practice",
                    answers: selected,
                    onAnswer: (qid, oi) => answerPractice(qid, oi, cfg.questions.find((x) => x.id === qid)?.answer === oi),
                  })
                )
              )}
            </div>
          )}

          {/* ============ FLASHCARDS ============ */}
          {view === "flashcards" && (
            <div>
              <div className="card p-3 mb-3">
                <div className="row g-3 align-items-end">
                  <div className="col-md-5">
                    <h3 className="h5 mb-1">Flashcards — spaced review</h3>
                    <p className="small text-muted mb-0">
                      {cfg.flashcards.length} cards. {dueCards.length} due now ·{" "}
                      {Object.keys(state.flash).length} reviewed at least once.
                      Grade each card honestly: Again brings it back in ~10 minutes, Hard in a day,
                      Good in 3 days, Easy in a week.
                    </p>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="flash-topic">Filter by {cfg.sectionLabel.toLowerCase()}</label>
                    <select
                      id="flash-topic"
                      className="form-select"
                      value={flashTopic}
                      onChange={(e) => { setFlashTopic(e.target.value); setCardIndex(0); setFlipped(false); }}
                    >
                      <option value="all">All {cfg.sectionsLabel}</option>
                      {[...new Set(cfg.flashcards.map((c) => c.topic))].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <button
                      className="btn btn-outline-secondary w-100"
                      onClick={() => { setCardIndex(0); setFlipped(false); toast("Deck reshuffled — due cards first."); }}
                    >
                      ↻ Restart deck
                    </button>
                  </div>
                </div>
              </div>
              {currentCard ? (
                <div>
                  <div className="card flashcard" onClick={() => setFlipped((f) => !f)} role="button" tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped((f) => !f); } }}
                    aria-label={flipped ? "Flashcard answer — click to show question" : "Flashcard question — click to reveal answer"}>
                    <span className="badge text-bg-primary mb-3">{currentCard.c.topic}</span>
                    <p className="fs-5 mb-1">{flipped ? currentCard.c.back : currentCard.c.front}</p>
                    <small className="text-muted mt-3">
                      {flipped ? "Tap the card to see the question again" : "Tap the card to reveal the answer"}
                      {currentCard.reviews > 0 ? ` · reviewed ${currentCard.reviews} time${currentCard.reviews === 1 ? "" : "s"}` : ""}
                    </small>
                  </div>
                  <div className="d-flex flex-wrap justify-content-center gap-2 mt-3 no-print">
                    <button className="btn btn-danger" onClick={() => gradeCard("Again")} disabled={!flipped}>Again</button>
                    <button className="btn btn-warning" onClick={() => gradeCard("Hard")} disabled={!flipped}>Hard</button>
                    <button className="btn btn-success" onClick={() => gradeCard("Good")} disabled={!flipped}>Good</button>
                    <button className="btn btn-primary" onClick={() => gradeCard("Easy")} disabled={!flipped}>Easy</button>
                  </div>
                  <p className="text-center small text-muted mt-2">
                    {!flipped ? "Reveal the answer first, then grade yourself honestly." : `Card ${Math.min(cardIndex + 1, dueCards.length)} of ${dueCards.length} due now.`}
                  </p>
                </div>
              ) : (
                <div className="card p-4 text-center">
                  <h3 className="h5">All caught up 🎉</h3>
                  <p className="mb-0">
                    No flashcards are due right now. Come back later — cards graded “Again” return in
                    about 10 minutes, “Hard” in a day, “Good” in 3 days, and “Easy” in a week.
                  </p>
                </div>
              )}
              <div className="card p-3 mt-3">
                <h3 className="h6">All {cfg.flashcards.length} cards</h3>
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead><tr><th>Card</th><th>{cfg.sectionLabel}</th><th>Status</th></tr></thead>
                    <tbody>
                      {flashDeck.map(({ c, due, reviews }) => (
                        <tr key={c.id}>
                          <td>{c.front}</td>
                          <td>{c.topic}</td>
                          <td>
                            {reviews === 0 ? <span className="badge badge-soft">New</span>
                              : due ? <span className="badge text-bg-warning">Due now</span>
                              : <span className="badge text-bg-success">Reviewed ×{reviews}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============ READINESS ============ */}
          {view === "readiness" && (
            <div>
              <div className="row g-3">
                <div className="col-md-5">
                  <div className="card p-4 text-center">
                    <h3 className="h5">Overall readiness</h3>
                    {donut(readiness)}
                    <div className="mt-2">
                      <span className={`badge text-bg-${verdict.cls} fs-6`}>{verdict.label}</span>
                    </div>
                    <p className="mt-3 mb-0">{verdict.text}</p>
                  </div>
                  <div className="card p-3 mt-3">
                    <h3 className="h6">How the score is built (0–100)</h3>
                    <ul className="mb-0 small">
                      <li>{cfg.sectionLabel} coverage: {takenDoneCount}/{takenSectionIds.length} {cfg.sectionsLabel} — <strong>{Math.round(coverage * 40)}/40</strong></li>
                      <li>Hours studied: {fmtHours(state.hoursLogged)} of {cfg.targetHoursLabel} — <strong>{Math.round(hoursFrac * 25)}/25</strong></li>
                      <li>Bank practice accuracy: {practiceTotal > 0 ? `${Math.round(practiceAcc * 100)}%` : "no questions yet"}{practiceTotal > 0 && practiceTotal < 10 ? ` — counts fully after 10 questions answered` : ""} — <strong>{Math.round(accPts)}/20</strong></li>
                      <li>Mock performance: best {bestAnyMock}% vs the {cfg.benchmarkName}{MockProgress.mockCount(state.mockResults, "external") > 0 ? ` — best external mock ${bestExternal}%` : ""} — <strong>{Math.round(Math.min(bestAnyMock / MOCK_BENCHMARK, 1) * 15)}/15</strong></li>
                    </ul>
                    <p className="small text-muted mt-2 mb-0">{cfg.benchmarkNote}</p>
                  </div>
                  {/* Priority 5 — readiness forecast: where the score is
                      heading at the pace the learner is actually going.
                      A projection, never a promise. */}
                  <div className="card p-3 mt-3">
                    <h3 className="h6">Readiness forecast — at your pace</h3>
                    <p className="mb-1">
                      {forecastHeadline}
                      {forecastBlockedLine ? ` ${forecastBlockedLine}` : ""}
                    </p>
                    <p className="small text-muted mb-1">{readinessForecast.basis}</p>
                    <p className="small text-muted mb-0">
                      Projected {readinessForecast.projectedAtExam}/100 by the exam.
                    </p>
                    <ul className="small mb-0 mt-2">
                      {readinessForecast.assumptions.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="col-md-7">
                  <div className="card p-3 mb-3">
                    <h3 className="h5">Per-{cfg.sectionLabel.toLowerCase()} readiness</h3>
                    <p className="small text-muted">50 points for completing the guide, 50 for practice accuracy on that {cfg.sectionLabel.toLowerCase()}.</p>
                    {exam === "cpa" && (
                      <p className="small text-muted">All 6 sections are listed because the bank covers every Discipline — you take 4: the 3 Core sections plus your chosen Discipline.</p>
                    )}
                    {cfg.sections.map((t) => {
                      const r = topicReadiness(t.id);
                      return (
                        <div key={t.id} className="mb-2">
                          <div className="d-flex justify-content-between small">
                            <span>
                              {t.name}
                              {state.topicsDone[t.id] ? " ✓" : ""}
                              {state.drill[t.id]?.passed ? " · drill passed ✓" : ""}
                              {exam === "cpa" && state.sectionsPassed[t.id] ? ` · passed ${state.sectionsPassed[t.id]} 🎉` : ""}
                              <span className="text-muted"> · Mastery: {masterySummary(t.id)}</span>
                            </span>
                            <strong>{r}%</strong>
                          </div>
                          <div className="progress progress-thin" role="progressbar" aria-valuenow={r} aria-valuemin={0} aria-valuemax={100}>
                            <div
                              className={`progress-bar ${r >= 80 ? "bg-success" : r >= 50 ? "bg-primary" : r > 0 ? "bg-warning" : "bg-secondary"}`}
                              style={{ width: `${r}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="card p-3">
                    <h3 className="h5">Next actions — fastest way to raise your score</h3>
                    <ol className="mb-0">
                      {nextActions.map((a, i) => (
                        <li key={i} className="mb-1">{a}</li>
                      ))}
                    </ol>
                    <div className="d-flex flex-wrap gap-2 mt-3 no-print">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setView("guides")}>Open guides</button>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setView("bites")}>Bite-size lessons</button>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setView("practice")}>Practise questions</button>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setView("flashcards")}>Review flashcards</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ TRAINING SITES ============ */}
          {/* ============ TRAINING PATHS ============ */}
          {/* Learning paths: modules are the bank's own sections, lessons
              are the bite-size lessons — the same bites the Bite-size
              lessons view shows, organised into a path. Progress derives
              from bitesDone (lib/paths.ts), so nothing here stores
              progress separately. 3 steps: 1 Choose your path → 2 Learn
              → 3 Practice & track. */}
          {view === "paths" && (
            <div>
              <div className="card p-3 mb-3">
                <h2 className="h5 mb-1">Training paths — learn the syllabus, then drill it</h2>
                <p className="small text-muted mb-3">
                  Three steps: choose your path, work through short lessons, then practice the same
                  questions the lessons teach. Lessons are the bite-size lessons, organised by the
                  bank&apos;s own topics — nothing new to learn twice.
                </p>
                <div className="d-flex flex-wrap gap-2" role="group" aria-label="Training steps">
                  <button
                    className={`btn btn-sm ${pathStep === 1 ? "btn-primary" : "btn-outline-secondary"}`}
                    onClick={() => setPathStep(1)}
                    aria-current={pathStep === 1 ? "step" : undefined}
                  >
                    1 · Choose your path
                  </button>
                  <button
                    className={`btn btn-sm ${pathStep === 2 ? "btn-primary" : "btn-outline-secondary"}`}
                    onClick={() => { setPathLesson(null); setPathLessonFlipped(false); setPathStep(2); }}
                    aria-current={pathStep === 2 ? "step" : undefined}
                  >
                    2 · Learn
                  </button>
                  <button
                    className={`btn btn-sm ${pathStep === 3 ? "btn-primary" : "btn-outline-secondary"}`}
                    onClick={() => setPathStep(3)}
                    aria-current={pathStep === 3 ? "step" : undefined}
                  >
                    3 · Practice &amp; track
                  </button>
                </div>
              </div>

              {pathStep === 1 && (
                <div>
                  {resumeTarget && (
                    <div className="card p-3 p-md-4 mb-3 border-primary">
                      <h3 className="h5 mb-1">Continue where you left off</h3>
                      <p className="mb-2">
                        {resumeTarget.name}: {resumeTarget.lesson.title} · ~{resumeTarget.lesson.minutes} min
                      </p>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => openPathLesson(resumeTarget.examId, resumeTarget.lesson.id)}
                      >
                        Resume lesson →
                      </button>
                    </div>
                  )}
                  <div className="row g-3">
                    {allTrackProgress.map((t) => (
                      <div key={t.id} className="col-md-6">
                        <div className="card p-3 h-100">
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div>
                              <h3 className="h5 mb-0">{t.name}</h3>
                              <p className="small text-muted mb-0">{t.tagline}</p>
                            </div>
                            {t.id === exam && <span className="badge text-bg-primary">Current</span>}
                          </div>
                          <p className="small text-muted mt-2 mb-1">
                            {t.modules.length} modules · {t.progress.total} lessons · ~{t.progress.minutesTotal} min
                          </p>
                          <p className="small mb-1">
                            {t.progress.done} of {t.progress.total} lessons done · {t.progress.pct}%
                          </p>
                          <div className="progress mb-2" role="progressbar" aria-valuenow={t.progress.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${t.name} training progress`}>
                            <div className="progress-bar" style={{ width: `${t.progress.pct}%` }} />
                          </div>
                          <button
                            className="btn btn-primary btn-sm"
                            aria-label={`Open ${t.name} training path`}
                            onClick={() => openTrack(t.id)}
                          >
                            {t.progress.done > 0 ? `Continue ${t.short} path →` : `Start ${t.short} path →`}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="small text-muted mt-3 mb-0">
                    Five tracks, {allTrackProgress.reduce((s, t) => s + t.progress.total, 0)} lessons in total.
                    Every lesson ends with a drill of its own section&apos;s bank questions.
                  </p>
                </div>
              )}

              {pathStep === 2 && (
                <div>
                  <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                    <div>
                      <h3 className="h5 mb-0">{cfg.name} path</h3>
                      <p className="small text-muted mb-0">
                        {pathProg.done} of {pathProg.total} lessons done · {pathProg.pct}% ·{" "}
                        {pathProg.minutesDone} of {pathProg.minutesTotal} min learned
                      </p>
                    </div>
                    <div className="d-flex gap-2">
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => setPathStep(1)}>
                        ← Choose a path
                      </button>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setPathStep(3)}>
                        Practice &amp; track →
                      </button>
                    </div>
                  </div>

                  {pathLessonObj ? (
                    <div className="card p-4 mb-3" onTouchStart={onPathTouchStart} onTouchEnd={onPathTouchEnd}>
                      <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                        <div style={{ minWidth: 0 }}>
                          <div className="small text-muted mb-1">{pathLessonModule?.sectionName}</div>
                          <span className="badge badge-soft">Lesson {pathLessonIdx + 1} of {pathFlatLessons.length}</span>
                          <span className="badge badge-soft ms-2">~{pathLessonObj.minutes} minutes</span>
                          <h3 className="h4 mt-2">{pathLessonObj.title}</h3>
                        </div>
                        <button className="btn btn-sm btn-outline-secondary no-print" onClick={() => { setPathLesson(null); setPathLessonFlipped(false); }}>Close ✕</button>
                      </div>
                      <h4 className="h6 mt-2">Learn</h4>
                      {pathLessonObj.learn.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                      <h4 className="h6">Key points</h4>
                      <ul>
                        {pathLessonObj.keyPoints.map((k, i) => (
                          <li key={i}>{k}</li>
                        ))}
                      </ul>
                      <h4 className="h6">Worked example</h4>
                      <p className="small text-muted">Work it before you peek — the answer shows the working.</p>
                      <div
                        className="card flashcard"
                        style={{ minHeight: 180 }}
                        onClick={() => setPathLessonFlipped((f) => !f)}
                        role="button"
                        tabIndex={0}
                        aria-label={pathLessonFlipped ? "Worked answer — activate to show the question again" : "Recall question — activate to reveal the worked answer"}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPathLessonFlipped((f) => !f); } }}
                      >
                        <p className="fs-5 mb-1">{pathLessonFlipped ? pathLessonObj.recallBack : pathLessonObj.recallFront}</p>
                        <small className="text-muted mt-3">{pathLessonFlipped ? "Tap to see the question again" : "Tap to reveal the worked answer"}</small>
                      </div>
                      <h4 className="h6 mt-3">Practice</h4>
                      <p className="small text-muted">Five questions on {pathLessonModule?.sectionName}. Answer them now, while the idea is fresh.</p>
                      <div className="d-flex flex-wrap gap-2 no-print">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => { setPracticeTopic(pathLessonObj.sectionId); setPathReturn(pathLessonObj.id); setView("practice"); startDrillFor(pathLessonObj.sectionId); }}
                        >
                          Drill {pathLessonModule?.sectionName} (5 questions) →
                        </button>
                        <button className="btn btn-success" onClick={() => completeBite(pathLessonObj.id, "Lesson")}>
                          ✓ Mark lesson complete — schedule review
                        </button>
                      </div>
                      <p className="small text-muted mt-2 mb-0">
                        After completing a lesson, it comes back for spaced review at 1 day, 3 days, 7 days, then 14 days.
                        {state.bitesDone[pathLessonObj.id] ? ` You have reviewed this lesson ${state.bitesDone[pathLessonObj.id].reviews} time${state.bitesDone[pathLessonObj.id].reviews === 1 ? "" : "s"}.` : ""}
                      </p>
                      <div className="d-flex flex-wrap justify-content-between gap-2 mt-4 pt-3 border-top no-print">
                        <button
                          className="btn btn-outline-primary btn-sm"
                          disabled={pathLessonIdx <= 0}
                          onClick={() => goToPathLesson(pathLessonIdx - 1)}
                        >
                          ← Previous lesson
                        </button>
                        <button className="btn btn-outline-secondary btn-sm" onClick={() => { setPathLesson(null); setPathLessonFlipped(false); }}>
                          Close ✕
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={pathLessonIdx < 0 || pathLessonIdx >= pathFlatLessons.length - 1}
                          onClick={() => goToPathLesson(pathLessonIdx + 1)}
                        >
                          Next lesson →
                        </button>
                      </div>
                      <p className="small text-muted text-center mt-2 mb-0">Swipe on mobile, or use ← → above.</p>
                    </div>
                  ) : (
                    pathModules.map((m) => (
                      <div key={m.sectionId} className="card p-3 mb-3">
                        <div className="d-flex justify-content-between align-items-center">
                          <h3 className="h5 mb-0">{m.sectionName}</h3>
                          <span className="badge badge-soft">{m.doneCount}/{m.lessons.length} lessons done</span>
                        </div>
                        <div className="mt-2">
                          {m.lessons.map((b) => {
                            const st = state.bitesDone[b.id];
                            const due = st && st.nextDue <= Date.now();
                            return (
                              <div key={b.id} className="d-flex flex-wrap gap-2 align-items-center justify-content-between border rounded p-2 mb-2">
                                <div>
                                  <strong>{b.title}</strong>
                                  <span className="text-muted small"> · ~{b.minutes} min</span>
                                  {st ? (
                                    <span className={`badge ms-2 ${due ? "text-bg-warning" : "text-bg-success"}`}>
                                      {due ? "Due for review" : `Done ✓ ×${st.reviews}`}
                                    </span>
                                  ) : (
                                    <span className="badge badge-soft ms-2">New</span>
                                  )}
                                </div>
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  aria-label={`Open lesson: ${b.title}`}
                                  onClick={() => { setPathLesson(b.id); setPathLessonFlipped(false); }}
                                >
                                  {st ? "Review lesson →" : "Start lesson →"}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {pathStep === 3 && (
                <div>
                  <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                    <div>
                      <h3 className="h5 mb-0">Practice &amp; track</h3>
                      <p className="small text-muted mb-0">
                        Progress across all five tracks, computed from your lessons — the same numbers as the bites view and the dashboard.
                      </p>
                    </div>
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => { setPathLesson(null); setPathLessonFlipped(false); setPathStep(2); }}>
                      ← Back to lessons
                    </button>
                  </div>

                  <div className="card p-3 mb-3">
                    <div className="row g-2 text-center">
                      <div className="col-4">
                        <div className="fw-bold fs-5">
                          {allTrackProgress.reduce((s, t) => s + t.progress.done, 0)} / {allTrackProgress.reduce((s, t) => s + t.progress.total, 0)}
                        </div>
                        <small className="text-muted">lessons done</small>
                      </div>
                      <div className="col-4">
                        <div className="fw-bold fs-5">
                          {allTrackProgress.reduce((s, t) => s + t.progress.minutesDone, 0)} / {allTrackProgress.reduce((s, t) => s + t.progress.minutesTotal, 0)} min
                        </div>
                        <small className="text-muted">minutes learned</small>
                      </div>
                      <div className="col-4">
                        <div className="fw-bold fs-5">{allTrackProgress.reduce((s, t) => s + t.progress.dueCount, 0)}</div>
                        <small className="text-muted">due for review</small>
                      </div>
                    </div>
                  </div>

                  <div className="card p-3 mb-3">
                    <h3 className="h5">Progress per track</h3>
                    {allTrackProgress.map((t) => (
                      <div key={t.id} className="border rounded p-2 mb-2">
                        <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                          <strong>{t.name}</strong>
                          <span className="small text-muted">
                            {t.progress.done} of {t.progress.total} lessons · {t.progress.pct}% ·{" "}
                            {t.progress.minutesDone} of {t.progress.minutesTotal} min
                          </span>
                        </div>
                        <div className="progress mt-1" role="progressbar" aria-valuenow={t.progress.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${t.name} training progress`}>
                          <div className="progress-bar" style={{ width: `${t.progress.pct}%` }} />
                        </div>
                        <div className="mt-2">
                          <button className="btn btn-outline-primary btn-sm" onClick={() => openTrack(t.id)}>
                            {t.progress.nextLesson
                              ? `Continue: ${t.progress.nextLesson.title} →`
                              : t.progress.done > 0
                                ? "Path complete ✓ — Review lessons →"
                                : `Start ${t.short} path →`}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {resumeTarget && resumeTarget.examId === exam && (
                    <div className="card p-3 mb-3 border-primary">
                      <h3 className="h5 mb-1">Continue where you left off</h3>
                      <p className="mb-2">
                        {resumeTarget.name}: {resumeTarget.lesson.title} · ~{resumeTarget.lesson.minutes} min
                      </p>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => openPathLesson(resumeTarget.examId, resumeTarget.lesson.id)}
                      >
                        Resume lesson →
                      </button>
                    </div>
                  )}

                  {dueBites.length > 0 && (
                    <div className="card p-3 mb-3">
                      <h3 className="h5">Due for review — {cfg.name}</h3>
                      <p className="small text-muted">Spaced review is what makes it stick.</p>
                      {dueBites.map((b) => (
                        <div key={b.id} className="d-flex flex-wrap gap-2 align-items-center justify-content-between border rounded p-2 mb-2">
                          <div>
                            <strong>{b.title}</strong>
                            <span className="text-muted small"> · {b.sectionName}</span>
                          </div>
                          <button className="btn btn-sm btn-outline-primary" onClick={() => openPathLesson(exam, b.id)}>
                            Review lesson →
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="card p-3 mb-3">
                    <h3 className="h5">Drill by module — {cfg.name}</h3>
                    <p className="small text-muted">Five questions per module, adaptive to your mastery.</p>
                    <div className="d-flex flex-wrap gap-2">
                      {pathModules.map((m) => (
                        <button
                          key={m.sectionId}
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => { setPracticeTopic(m.sectionId); setView("practice"); startDrillFor(m.sectionId); }}
                        >
                          Drill {m.sectionName} →
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {view === "training" && (
            <div>
              <div className="alert alert-warning">
                <strong>Prices change — confirm at checkout.</strong> Figures below were verified
                Nov 28, 2026. Providers run sales often (the sale prices shown are what was listed
                that day), and packages change. Confirm the price, the question count, and the access
                length on the provider's own site before you pay.
              </div>
              <div className="card p-3 mb-3">
                <h3 className="h5">{cfg.name} — training providers compared</h3>
                <p className="small text-muted">
                  You do not need a paid course to pass — {cfg.trainingFreeNote}. A course buys structure, a big question bank, and mocks. Pick the one that fits how you study.
                </p>
                {/* Desktop table (md+). On phones the same providers
                    render as stacked cards below — a 6-column table
                    cannot fit 390px (benchmark: every label legible,
                    no hidden column). */}
                <div className="table-responsive d-none d-md-block">
                  <table className="table table-hover">
                    <thead>
                      <tr><th>Provider</th><th>Best for</th><th>Price (Nov 28, 2026 — confirm at checkout)</th><th>Questions</th><th>Mocks</th><th>Access</th></tr>
                    </thead>
                    <tbody>
                      {cfg.providers.map((p) => (
                        <tr key={p.name}>
                          <td><strong>{p.name}</strong></td>
                          <td>{p.bestFor}</td>
                          <td>{p.price}</td>
                          <td>{p.questions}</td>
                          <td>{p.mocks}</td>
                          <td>{p.access}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Mobile stacked cards (<md): same data, nothing hidden.
                    Labeled lines, not badges — Bootstrap badges are
                    white-space: nowrap, and a long value ("Questions:
                    QBank 2,600+ questions") would force the card past
                    390px. */}
                <div className="d-md-none d-grid gap-2">
                  {cfg.providers.map((p) => (
                    <div key={p.name} className="border rounded p-3">
                      <strong>{p.name}</strong>
                      <div className="small mt-1"><span className="text-muted">Price: </span>{p.price}</div>
                      <div className="small"><span className="text-muted">Best for: </span>{p.bestFor}</div>
                      <div className="small"><span className="text-muted">Questions: </span>{p.questions}</div>
                      <div className="small"><span className="text-muted">Mocks: </span>{p.mocks}</div>
                      <div className="small"><span className="text-muted">Access: </span>{p.access}</div>
                    </div>
                  ))}
                </div>
                <p className="small text-muted mb-0">{cfg.providerNote}</p>
              </div>
              <div className="card p-3">
                <h3 className="h5">How to choose</h3>
                <ul className="mb-0">
                  <li><strong>Self-study and disciplined?</strong> The cheapest solid option plus this app's question bank and mocks is enough — spend the money you save on the exam fee itself.</li>
                  <li><strong>Need structure?</strong> Pick the course whose teaching style fits you — {cfg.trainingChoose} — and use its adaptive engine to target weak areas.</li>
                  <li><strong>Short on time?</strong> The question bank matters more than the videos. {cfg.trainingTimeNote}</li>
                  <li><strong>Already failed once?</strong> Pass protection (a free repeat) is worth more than a discount — check the conditions before you buy.</li>
                </ul>
              </div>
            </div>
          )}

          {/* ============ STUDY METHOD ============ */}
          {view === "method" && (
            <div>
              <div className="card p-3 mb-3">
                <h3 className="h5">How remembering works — in plain language</h3>
                <p className="small text-muted">This app is built on four findings from learning science. Knowing why the method works makes it easier to trust on the days motivation is low.</p>
                <div className="row g-3">
                  {MEMORY_SCIENCE.map((s) => (
                    <div key={s.title} className="col-md-6">
                      <div className="card p-3 h-100">
                        <h4 className="h6">{s.title}</h4>
                        <p className="mb-1">{s.text}</p>
                        <p className="small text-muted mb-0">Source: {s.source}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card p-3 mb-3">
                <h3 className="h5">How each feature uses the science</h3>
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead><tr><th>Feature in this app</th><th>Principle it uses</th></tr></thead>
                    <tbody>
                      {FEATURE_MAP.map((f) => (
                        <tr key={f.feature}><td><strong>{f.feature}</strong></td><td>{f.principle}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="card p-3 mb-3">
                <h3 className="h5">How passers actually study — {cfg.name}</h3>
                <p>{cfg.methodIntro}</p>
                {cfg.method.map((ph) => (
                  <div key={ph.title} className="border rounded p-3 mb-2">
                    <div className="d-flex justify-content-between flex-wrap gap-2">
                      <strong>{ph.title}</strong>
                      <span className="badge text-bg-primary">{ph.timing}</span>
                    </div>
                    <ul className="mb-0 mt-2">
                      {ph.points.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="card p-3">
                <h3 className="h5">Your spaced-review schedule</h3>
                <p className="mb-1">Every bite and flashcard you complete comes back at <strong>1 day, 3 days, 7 days, then 14 days</strong>. Each review makes the memory last longer — that is the forgetting curve, flattened.</p>
                <p className="small text-muted mb-0">
                  Right now: {dueBites.length} bite{dueBites.length === 1 ? "" : "s"} and {dueCards.length} flashcard{dueCards.length === 1 ? "" : "s"} due for review.
                  {state.streakCount > 0 ? ` 🔥 ${state.streakCount}-day streak — a 5-minute quiz keeps it alive.` : ""}
                </p>
                <div className="d-flex flex-wrap gap-2 mt-3 no-print">
                  <button className="btn btn-outline-primary btn-sm" onClick={() => setView("bites")}>Open bite-size lessons</button>
                  <button className="btn btn-outline-primary btn-sm" onClick={() => setView("flashcards")}>Review flashcards</button>
                </div>
              </div>
            </div>
          )}

          {/* ============ EXAM GUIDE ============ */}
          {view === "guide" && (
            <div>
              <div className="alert alert-warning">
                <strong>Check before you register.</strong> Dates, fees and rules below were verified
                Nov 28, 2026. {cfg.guideAlertNote}
              </div>
              {exam === "cfa" ? (
                <div>
                  <div className="card p-3 mb-3">
                    <h3 className="h5">2027 Level I exam windows</h3>
                    <p className="small text-muted">Level I is offered 4 times a year — February, May, August, November — at Prometric test centres.</p>
                    {/* Desktop table (md+). On phones the same windows
                        render as stacked cards below — a 6-column table
                        cannot fit 390px (benchmark: every label legible,
                        no hidden column). */}
                    <div className="table-responsive d-none d-md-block">
                      <table className="table table-hover">
                        <thead>
                          <tr><th>Window</th><th>Exam dates</th><th>Registration</th><th>Scheduling</th><th>Reschedule</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                          {EXAM_WINDOWS.map((w) => (
                            <tr key={w.id} className={state.examWindowId === w.id ? "table-primary" : ""}>
                              <td><strong>{w.label}</strong></td>
                              <td>{w.dates}</td>
                              <td>{w.registration}</td>
                              <td>{w.scheduling}</td>
                              <td>{w.reschedule}</td>
                              <td><span className="badge text-bg-secondary">{w.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Mobile stacked cards (<md): same data, same
                        selected-window highlight, nothing hidden. */}
                    <div className="d-md-none d-grid gap-2">
                      {EXAM_WINDOWS.map((w) => (
                        <div key={w.id} className={`border rounded p-3 ${state.examWindowId === w.id ? "border-primary" : ""}`}>
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <strong>{w.label}</strong>
                            <span className="d-flex flex-wrap gap-1 justify-content-end">
                              {state.examWindowId === w.id && (<span className="badge text-bg-primary">Your window</span>)}
                              <span className="badge text-bg-secondary">{w.status}</span>
                            </span>
                          </div>
                          <div className="small mt-1"><span className="text-muted">Exam dates: </span>{w.dates}</div>
                          <div className="small"><span className="text-muted">Registration: </span>{w.registration}</div>
                          <div className="small"><span className="text-muted">Scheduling: </span>{w.scheduling}</div>
                          <div className="small"><span className="text-muted">Reschedule: </span>{w.reschedule}</div>
                        </div>
                      ))}
                    </div>
                    <button
                      className="btn btn-outline-primary btn-sm no-print"
                      onClick={() => { setView("plan"); toast("Pick your window in the study plan."); }}
                    >
                      Use a window in my study plan →
                    </button>
                  </div>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Exam format</h3>
                        <p>{FACTS.format}</p>
                        <p className="mb-0">
                          Two sessions with a break in between. Pace yourself at about 90 seconds a
                          question — if a question is eating time, mark it, move on, and come back.
                          There is no penalty for a wrong answer, so never leave one blank.
                        </p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Fees</h3>
                        <p>{FACTS.fees}</p>
                        <p className="mb-0 small text-muted">
                          Register early — the early fee saves US$350 against the standard fee.
                        </p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Approved calculators</h3>
                        <p>{FACTS.calculators}</p>
                        <p className="mb-0">
                          Practise on the exact calculator you will use on exam day. Learn its
                          time-value-of-money keys until they are automatic — it saves minutes on
                          every quantitative question.
                        </p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Exam day — Prometric</h3>
                        <ul className="mb-0">
                          <li>Arrive early — Prometric centres check you in well before the session starts.</li>
                          <li>Bring the ID that matches your CFA Institute registration exactly (normally your passport).</li>
                          <li>Bring only your approved calculator; lockers are provided for everything else.</li>
                          <li>Know your centre location and route the day before — do not leave it to exam morning.</li>
                          <li>Use the break between sessions to eat, drink water, and reset — not to cram.</li>
                        </ul>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Results timing</h3>
                        <p>{FACTS.results}</p>
                        <p className="mb-0">
                          Results come by email and on your CFA Institute account. Plan something
                          pleasant for results week — you will have earned it either way.
                        </p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Pass rates &amp; the minimum passing score</h3>
                        <p>{FACTS.passRates}</p>
                        <p>{FACTS.mps}</p>
                        <p className="mb-0 small text-muted">{FACTS.mockTargetNote}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : exam === "cpa" ? (
                <div>
                  {stateBoard && (
                    <div className="card p-3 mb-3">
                      <h3 className="h5">My state board — {stateBoard.name}</h3>
                      <p className="small text-muted">{stateBoard.boardName}. {stateBoard.id === "wa" ? "Rules verified Nov 28, 2026 — confirm with the board before you apply." : "Rules vary by state — confirm with your board before you apply."}</p>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <h4 className="h6">To sit — {stateBoard.sitHours}</h4>
                          <ul className="small mb-0">
                            {stateBoard.sitPoints.map((p, i) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                          <p className="small text-muted mt-2 mb-0">{stateBoard.sitNote}</p>
                        </div>
                        <div className="col-md-6">
                          <h4 className="h6">Licensure — {stateBoard.pathways.length > 1 ? "three pathways" : "varies by state"}</h4>
                          {stateBoard.pathways.length > 1 ? (
                            <ul className="small mb-0">
                              {stateBoard.pathways.map((p) => (
                                <li key={p.id}><strong>{p.label}:</strong> {p.education} — experience {p.experience}.{p.note ? ` ${p.note}` : ""}</li>
                              ))}
                            </ul>
                          ) : (
                            <p className="small mb-0">{stateBoard.pathwayNote}</p>
                          )}
                          <p className="small mt-2 mb-0"><strong>Ethics:</strong> {stateBoard.ethics}</p>
                          <p className="small mt-2 mb-0"><strong>Experience:</strong> {stateBoard.experienceNote}</p>
                        </div>
                      </div>
                      <p className="small mt-3 mb-1"><strong>Keeping the licence:</strong> {stateBoard.cpe}</p>
                      {stateBoard.quirks.length > 0 && (
                        <ul className="small mb-1">
                          {stateBoard.quirks.map((q, i) => (
                            <li key={i}>{q}</li>
                          ))}
                        </ul>
                      )}
                      <p className="small text-muted mb-0">{stateBoard.feeNote}</p>
                      <button className="btn btn-outline-primary btn-sm mt-2" onClick={() => setView("plan")}>Change my state board in the study plan →</button>
                    </div>
                  )}
                  <div className="card p-3 mb-3">
                    <h3 className="h5">The four sections</h3>
                    <p className="small text-muted">{CPA_FACTS.structure}</p>
                    {/* Desktop table (md+). On phones the same sections
                        render as stacked cards below — a 5-column table
                        cannot fit 390px (benchmark: every label legible,
                        no hidden column). */}
                    <div className="table-responsive d-none d-md-block">
                      <table className="table table-hover">
                        <thead>
                          <tr><th>Section</th><th>Format</th><th>MCQ + TBS</th><th>Score weight</th><th>Builds on</th></tr>
                        </thead>
                        <tbody>
                          {cfg.sections.map((s) => {
                            const cpa = s as unknown as { mcq: number; tbs: number; mcqWeight: string; buildsOn: string };
                            return (
                              <tr key={s.id}>
                                <td><strong>{s.short} — {s.name}</strong></td>
                                <td>{s.weight}</td>
                                <td>{cpa.mcq} MCQ + {cpa.tbs} TBS</td>
                                <td>{cpa.mcqWeight} MCQ/TBS</td>
                                <td>{cpa.buildsOn}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {/* Mobile stacked cards (<md): same data, nothing hidden. */}
                    <div className="d-md-none d-grid gap-2">
                      {cfg.sections.map((s) => {
                        const cpa = s as unknown as { mcq: number; tbs: number; mcqWeight: string; buildsOn: string };
                        return (
                          <div key={s.id} className="border rounded p-3">
                            <strong>{s.short} — {s.name}</strong>
                            <div className="small mt-1"><span className="text-muted">Format: </span>{s.weight}</div>
                            <div className="small"><span className="text-muted">Questions: </span>{cpa.mcq} MCQ + {cpa.tbs} TBS</div>
                            <div className="small"><span className="text-muted">Score weight: </span>{cpa.mcqWeight} MCQ/TBS</div>
                            <div className="small"><span className="text-muted">Builds on: </span>{cpa.buildsOn}</div>
                          </div>
                        );
                      })}
                    </div>
                    <p className="small text-muted mb-0">{CPA_FACTS.format}</p>
                  </div>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Fees</h3>
                        <p>{CPA_FACTS.fees}</p>
                        <p className="mb-0 small text-muted">A retake costs roughly $365 per section — passing first time is the cheapest option.</p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Testing windows — and the July 2027 change</h3>
                        <p>{CPA_FACTS.windows}</p>
                        <p className="mb-0 small text-muted">Discipline sections are only offered in the first month of each quarter — plan your Discipline around January, April, July, or October.</p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Score releases</h3>
                        <p>{CPA_FACTS.scores}</p>
                        <p className="mb-0">Your {creditMonths}-month credit clock starts on the score release date of your first pass, not on the exam date.</p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">The {creditMonths}-month credit clock</h3>
                        <p>{stateBoard && stateBoard.id !== "general" ? stateBoard.creditNote : CPA_FACTS.credit}</p>
                        <p className="mb-0 small text-muted">{stateBoard && stateBoard.id === "wa" ? "Washington allows no exceptions to this window — track it carefully." : "Check your state's exact rule — a few states differ."}</p>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card p-3 h-100">
                        <h3 className="h5">Pass rates</h3>
                        <p>{CPA_FACTS.passRates}</p>
                        <p className="mb-0 small text-muted">{CPA_FACTS.hr1}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <SecurityGuide facts={cfg.facts} sections={cfg.sections} />
              )}
            </div>
          )}

          {/* ============ FORMULAS ============ */}
          {view === "formulas" && (
            <div>
              <div className="card p-3 mb-3">
                <div className="row g-2 align-items-end">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="formula-search">Search the {cfg.formulaLabel.toLowerCase()}</label>
                    <input id="formula-search" className="form-control" placeholder={cfg.formulaPlaceholder} value={formulaFilter} onChange={(e) => setFormulaFilter(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <p className="small text-muted mb-0">
                      Every key {exam === "cfa" ? "formula" : "rule"} from the guides, in one printable sheet. Print this page
                      (Print button, top right) for a last-week revision sheet.
                    </p>
                  </div>
                </div>
              </div>
              {cfg.sections.map((t) => {
                const q = formulaFilter.trim().toLowerCase();
                const formulas = t.formulas.filter(
                  (f) => !q || f.name.toLowerCase().includes(q) || f.formula.toLowerCase().includes(q)
                );
                if (formulas.length === 0) return null;
                return (
                  <div key={t.id} className="card p-3 mb-3">
                    <h3 className="h5">{t.name} <span className="badge text-bg-primary ms-1">{t.weight}</span></h3>
                    {/* Desktop table (md+). On phones the same formulas
                        render as stacked cards below — the 3-column
                        table runs past 390px (expression + note), and
                        the benchmark requires every label legible with
                        no hidden column. */}
                    <div className="table-responsive d-none d-md-block">
                      <table className="table table-sm">
                        <thead><tr><th>{exam === "cfa" ? "Formula" : "Rule"}</th><th>Expression</th><th>Note</th></tr></thead>
                        <tbody>
                          {formulas.map((f, i) => (
                            <tr key={i}>
                              <td><strong>{f.name}</strong></td>
                              <td><span className="formula-chip">{f.formula}</span></td>
                              <td>{f.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Mobile stacked cards (<md): same formulas, same
                        notes, nothing hidden. */}
                    <div className="d-md-none d-grid gap-2">
                      {formulas.map((f, i) => (
                        <div key={i} className="border rounded p-3">
                          <strong>{f.name}</strong>
                          <div className="mt-1"><span className="formula-chip">{f.formula}</span></div>
                          <div className="small text-muted mt-1">{f.note}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <footer className="small text-muted mt-4 pb-3">
            {cfg.footerNote}
          </footer>
        </main>
      </div>

      {/* Toasts */}
      <div className="toast-stack no-print" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast show" role="status">
            <div className="toast-body">{t.msg}</div>
          </div>
        ))}
      </div>

      <Genie ctx={genieCtx} disabled={!!mockPaused} />
    </div>
  );
}
