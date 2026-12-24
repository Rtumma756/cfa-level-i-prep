/**
 * Exam Prep "Genie" — a floating helper built on the app's own data.
 *
 * English ONLY — no language toggle, no other languages anywhere.
 *
 * Genie is TALK ONLY (voice, no typing). The browser-voice path
 * answers here, client-side: keyword/intent matching over a fixed
 * knowledge base. No API key, no backend call, no cost, no LLM — Genie
 * answers from the app's live state (readiness, per-area readiness and
 * coverage, practice counts and accuracy, mocks, weakest areas, the
 * test ladder, the current exam track and window) and from fixed
 * guidance text about how each feature works. Exam facts are the same
 * verified facts the app itself shows (verified Nov 28, 2026) — Genie
 * never invents dates, fees or scores, and always says to confirm
 * dates and fees at the official site before registering or paying.
 *
 * Talk (components/Genie.tsx + lib/genie-live.ts) is Gemini Live
 * on the free tier when the server key is configured, falling back to
 * the browser voice — the panel always says which path is active.
 * The Live model gets the same live snapshot (buildLiveSnapshot) and
 * the same no-invention rule in its system instruction.
 *
 * Fixed behaviours, learned from live testing on the IndiaInvest Genie:
 * the End button is always visible while a Talk session runs, the mic
 * label always reflects the real state ("Listening…" only while
 * actually listening), and how-to questions get specific step-by-step
 * answers naming the app's real buttons — never a generic feature-list
 * blurb.
 */
import type { ExamId } from "./exams";
import { TIMED_PACE_SECONDS, timedMockSeconds, mockPlan, fullMockCopy, durationLabel } from "./mock-timer";

/** One exam area (topic / section / domain) with its live numbers. */
export interface GenieArea {
  id: string;
  name: string;
  /** Short name as the app shows it, e.g. "Ethics", "Quant". */
  short: string;
  /** Syllabus weight badge as the app shows it, e.g. "15–20%". */
  weight: string;
  /** Readiness 0–100: 50 pts guide + 50 pts practice accuracy. */
  readiness: number;
  /** Completion 0–100: 50 pts guide + 50 pts practice answered. */
  completion: number;
  guideDone: boolean;
  questionsTotal: number;
  questionsAnswered: number;
  /** Practice accuracy 0–100 in this area, or null when unanswered. */
  accuracy: number | null;
  bitesTotal: number;
  bitesDone: number;
  /* --- Curated syllabus content, exactly as the app states it --- */
  /** Weight note, e.g. "Down from 15–20% in 2026". */
  weightNote: string;
  /** Exam question count, e.g. "18–27 of 180". */
  questionsLabel: string;
  /** Study-hour guide, e.g. "30–45 hrs of ~300". */
  hoursLabel: string;
  /** The guide's summary paragraphs (the app's own curation). */
  summary: string[];
  /** The guide's "remember this" line. */
  rememberThis: string;
}

/** CFA exam facts exactly as the app states them (lib/data.ts FACTS). */
export interface CfaFacts {
  format: string;
  fees: string;
  calculators: string;
  passRates: string;
  mps: string;
  results: string;
}

export interface GenieContext {
  exam: ExamId;
  examName: string;
  readiness: number;
  verdictLabel: string;
  /** Readiness parts, out of 40 / 25 / 20 / 15. */
  readinessParts: { coverage: number; hours: number; accuracy: number; mock: number };
  coveragePct: number;
  topicsDone: number;
  topicsTotal: number;
  hoursLogged: number;
  targetHours: number;
  targetHoursLabel: string;
  practiceAnswered: number;
  practiceAccuracy: number; // 0–100
  attemptsAnswered: number;
  bestTimed: number;
  bestMixed: number;
  bestFull: number;
  bestExternal: number;
  mockExamsTaken: number;
  /** Attempts per mock kind, from the one shared derivation
   * (lib/mock-progress.ts). Attempted-ness comes from these counts —
   * never from whether the best score is above zero, so a mock taken
   * and scored 0% still reads as taken. */
  mockCounts: { timed: number; mixed: number; full: number; external: number };
  /** Unpaused Timed attempts — paused practice is excluded from best/readiness figures. */
  timedEligibleCount?: number;
  benchmark: number;
  benchmarkName: string;
  weakest: { name: string; readiness: number }[];
  areas: GenieArea[];
  syllabusLabel: string;
  ladderUnlocked: { drill: boolean; mixed: boolean; timed: boolean; full: boolean };
  drillPassed: number;
  examWindowLabel: string;
  examWindowDates: string;
  examWindowRegistration: string;
  examWindowScheduling: string;
  examWindowReschedule: string;
  examWindowStatus: string;
  /** Days until the exam window opens; null when the track has no fixed window. */
  daysToExam: number | null;
  questionBank: number;
  /** MCQ/written counts the strict-mode plan derives from (whole
   *  bank; CPA: the selected section) — Genie's full-mock figures
   *  come from the same mockPlan the clock runs. */
  mockBankCounts: { mcq: number; free: number };
  flashcardCount: number;
  flashcardsReviewed: number;
  flashcardsDue: number;
  biteCount: number;
  bitesDone: number;
  sectionLabel: string;
  sections: { name: string; weight: string }[];
  /** CFA facts only — null on the CPA / CISM / CISSP tracks. */
  cfaFacts: CfaFacts | null;
}

function fmtClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const sec = totalSeconds % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

/** UI strings for the Genie panel (English only). */
export const UI_STRINGS = {
  title: "Genie",
  ask: "Talk to Genie",
  thinking: "Genie is thinking…",
  minimize: "Minimize",
  close: "Close",
  micDenied:
    "Microphone access was denied — I can't listen. Allow the mic in your browser settings and try again.",
} as const;

/** One-line free-tier note + Learn more (shown in Talk when Live is configured). */
export const FREE_TIER_NOTE =
  "Live voice runs on Gemini's free tier — Google may use audio to improve its products. A paid plan (about $0.84/month) keeps it private.";
export const FREE_TIER_DETAILS =
  "The free tier costs nothing at your usage. The trade-off: Google may use your voice audio to improve its products. A paid Gemini plan costs about $0.84 a month at the same usage and does not use your audio to improve products. Nothing about the app changes — same Genie, same answers.";
export const FREE_TIER_MORE = "Learn more";

export function greetingFor(ctx: GenieContext): string {
  return `Hello! I'm Genie, your voice helper for ${ctx.examName} prep. Tap to start talking, then ask me how ready you are, how to take a drill or a mock, how to log an external mock, or when your exam is. I answer from your own progress and the app's syllabus and question bank — and nothing you say here is saved.`;
}

const DISCLAIMER =
  "Independent study aid — not affiliated with or endorsed by CFA Institute, the AICPA / NASBA, ISACA or ISC2. Confirm dates, fees and rules at the official site before registering or paying.";

function withDisclaimer(body: string): string {
  return `${body}\n\n${DISCLAIMER}`;
}

function steps(intro: string, items: string[]): string {
  return `${intro}\n${items.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;
}

/* ---------------- Contextual answers (from live app state) ---------------- */

function readinessAnswer(ctx: GenieContext): string {
  const p = ctx.readinessParts;
  const weakest =
    ctx.weakest.length > 0
      ? ctx.weakest.map((w) => `${w.name} (${w.readiness}%)`).join(", ")
      : "—";
  const bestMock =
    ctx.mockExamsTaken > 0
      ? `${Math.max(ctx.bestTimed, ctx.bestFull, ctx.bestExternal)}%`
      : "none yet";
  return `Your ${ctx.examName} readiness is ${ctx.readiness}/100 — ${ctx.verdictLabel}. It is built from four parts: coverage ${p.coverage}/40, study hours ${p.hours}/25, practice accuracy ${p.accuracy}/20, best mock ${p.mock}/15.\nYou have finished ${ctx.topicsDone} of ${ctx.topicsTotal} ${ctx.sectionLabel.toLowerCase()}s, logged ${Math.round(ctx.hoursLogged)} of ${ctx.targetHoursLabel} study hours, and answered ${ctx.practiceAnswered} practice questions at ${ctx.practiceAccuracy}% correct. Best mock so far: ${bestMock} (benchmark ${ctx.benchmarkName}).\nWeakest areas right now: ${weakest}.`;
}

function weakestAnswer(ctx: GenieContext): string {
  if (!ctx.weakest.length) {
    return "I can't see your weakest areas yet — finish a guide and answer a few practice questions first, then ask me again and I'll point at the weakest one.";
  }
  const list = ctx.weakest.map((w) => `${w.name} — readiness ${w.readiness}%`).join("\n");
  const first = ctx.weakest[0];
  return `Your weakest areas right now are:\n${list}\n\nStart with ${first.name}: open Guides, read its guide, then take its topic drill in Practice & mock (Rung 1). Five questions, pass at 60% — that one drill lifts both its readiness and your overall score.`;
}

function coverageAnswer(ctx: GenieContext): string {
  return `Coverage for ${ctx.examName}: ${ctx.topicsDone} of ${ctx.topicsTotal} ${ctx.sectionLabel.toLowerCase()}s finished (${ctx.coveragePct}%). You have answered ${ctx.attemptsAnswered} questions in total across the bank, drills, mixed sets and mocks, and finished ${ctx.bitesDone} of ${ctx.biteCount} bite-size lessons. The question bank has ${ctx.questionBank} questions and ${ctx.flashcardCount} flashcards.`;
}

/**
 * Answer about one named area, or null when the question names none.
 * Matches on the area id ("ethics", "quant", "fixed-income"), on the
 * short name, and on name words by prefix or shared stem — so "Quant"
 * finds Quantitative Methods and "Ethics" finds Ethical and Professional
 * Standards. Short question words (under 3 letters) never match.
 */
export function findArea(text: string, ctx: GenieContext): GenieArea | null {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  for (const area of ctx.areas) {
    const idParts = area.id.toLowerCase().split(/[^a-z0-9]+/);
    const nameWords = area.name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    const shortWords = area.short
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3);
    for (const q of words) {
      if (idParts.includes(q) || shortWords.includes(q)) return area;
      for (const nw of nameWords) {
        if (nw.startsWith(q) || q.startsWith(nw)) return area;
        // Shared stem of 5+ letters: "ethics" vs "ethical".
        let common = 0;
        while (common < Math.min(nw.length, q.length) && nw[common] === q[common]) common++;
        if (common >= 5) return area;
      }
    }
  }
  return null;
}

function areaAnswer(area: GenieArea, ctx: GenieContext): string {
  const acc =
    area.accuracy === null ? "no practice questions answered yet" : `${area.accuracy}% correct`;
  const next = !area.guideDone
    ? "Read the guide first — it is half the readiness for this area."
    : area.questionsAnswered < area.questionsTotal
      ? `Answer the remaining ${area.questionsTotal - area.questionsAnswered} practice question${area.questionsTotal - area.questionsAnswered === 1 ? "" : "s"}.`
      : area.readiness < 80
        ? "Drill the weak spots, then take a timed mock."
        : "Strong area — keep it warm with a mixed set.";
  return `${area.name} (${area.weight} of the exam): readiness ${area.readiness}/100 — 50 points for the guide (${area.guideDone ? "done" : "not read yet"}) and 50 for practice accuracy (${acc}). Completion ${area.completion}% — guide ${area.guideDone ? "done" : "not done"}, ${area.questionsAnswered} of ${area.questionsTotal} practice questions answered, ${area.bitesDone} of ${area.bitesTotal} bite-size lessons done.\nNext step: ${next}`;
}

/**
 * What the syllabus covers for one area — from the app's own curated
 * guide content (weight, exam question count, study hours, summary,
 * "remember this"), plus the app's live practice count for the area.
 */
function syllabusAreaAnswer(area: GenieArea, ctx: GenieContext): string {
  const summary = area.summary && area.summary.length ? area.summary[0] : "";
  const remember = area.rememberThis
    ? `\n\nRemember: ${area.rememberThis}`
    : "";
  return (
    `${area.name} — ${area.weight} of the exam (${area.weightNote}), about ${area.questionsLabel} questions and ${area.hoursLabel}.` +
    (summary ? `\n\nWhat the syllabus covers: ${summary}` : "") +
    remember +
    `\n\nIn this app: ${area.questionsTotal} practice questions for ${area.name} — you have answered ${area.questionsAnswered} of them${area.accuracy === null ? "" : ` at ${area.accuracy}% correct`}. Open Guides to read the full guide.`
  );
}

/** How many practice questions the bank has for one area. */
function bankAreaAnswer(area: GenieArea, ctx: GenieContext): string {
  return (
    `${area.name} has ${area.questionsTotal} practice questions in this app's bank (${area.questionsLabel} on the real exam). ` +
    `You have answered ${area.questionsAnswered} of them` +
    `${area.accuracy === null ? " — none answered yet" : ` at ${area.accuracy}% correct`}. ` +
    `Each question is labelled with the official syllabus topic it tests (${ctx.syllabusLabel}).`
  );
}

/** The whole syllabus: every area with its weight and exam question count. */
function syllabusOverviewAnswer(ctx: GenieContext): string {
  const lines = ctx.areas
    .map((a) => `${a.name} — ${a.weight} (${a.questionsLabel})`)
    .join("\n");
  const structure =
    ctx.exam === "cfa" && ctx.cfaFacts
      ? `\n\nExam structure: ${ctx.cfaFacts.format}`
      : "";
  return (
    `The ${ctx.examName} syllabus covers ${ctx.topicsTotal} ${ctx.sectionLabel.toLowerCase()}s:\n${lines}${structure}\n\nThe question bank has ${ctx.questionBank} practice questions across them, each labelled with the official syllabus topic (${ctx.syllabusLabel}). Open Guides to read any ${ctx.sectionLabel.toLowerCase()}'s full guide.`
  );
}

/** The whole question bank: total and per-area counts, from the real bank. */
function bankTotalAnswer(ctx: GenieContext): string {
  const lines = ctx.areas
    .map((a) => `${a.name}: ${a.questionsTotal}`)
    .join("\n");
  return (
    `The question bank has ${ctx.questionBank} practice questions in total, across ${ctx.topicsTotal} ${ctx.sectionLabel.toLowerCase()}s:\n${lines}\n\nYou have answered ${ctx.practiceAnswered} of them at ${ctx.practiceAccuracy}% correct. There are also ${ctx.flashcardCount} flashcards and ${ctx.biteCount} bite-size lessons.`
  );
}

function examDateAnswer(ctx: GenieContext): string {
  if (ctx.exam !== "cfa" || ctx.daysToExam === null) {
    return withDisclaimer(
      `This track has year-round scheduling — book when your readiness is 80+. Your readiness right now is ${ctx.readiness}/100 (${ctx.verdictLabel}).`,
    );
  }
  const days =
    ctx.daysToExam >= 0
      ? `That is ${ctx.daysToExam} days from today.`
      : "That window has now passed — pick a later window in the Study plan.";
  return withDisclaimer(
    `Your exam window is ${ctx.examWindowLabel} — ${ctx.examWindowDates}. ${ctx.examWindowRegistration}. ${ctx.examWindowScheduling}. ${ctx.examWindowReschedule}. ${days}`,
  );
}

function hoursAnswer(ctx: GenieContext): string {
  return steps(
    `You have logged ${Math.round(ctx.hoursLogged)} of ${ctx.targetHoursLabel} study hours (${Math.round(Math.min(ctx.hoursLogged / ctx.targetHours, 1) * 100)}% of the target). Here is how to log more:`,
    [
      "Open the Dashboard.",
      "Find the 'Log study hours' card.",
      "Type the hours you studied, e.g. 2.5, and tap 'Log hours'.",
      "Each session adds to your readiness — hours are worth 25 of the 100 points.",
    ],
  );
}

function practiceAnswer(ctx: GenieContext): string {
  return `Practice so far: ${ctx.practiceAnswered} bank questions answered at ${ctx.practiceAccuracy}% correct, and ${ctx.attemptsAnswered} questions answered in total across the bank, drills, mixed sets and mocks. The question bank has ${ctx.questionBank} questions, each labelled with the official syllabus topic it tests (${ctx.syllabusLabel}).\nBest scores: mixed set ${ctx.mockCounts.mixed > 0 ? `${ctx.bestMixed}%` : "not attempted"}, timed mock ${(ctx.timedEligibleCount ?? ctx.mockCounts.timed) > 0 ? `${ctx.bestTimed}%` : ctx.mockCounts.timed > 0 ? "paused attempt only — unpaused best pending" : "not attempted"}, full mock ${ctx.mockCounts.full > 0 ? `${ctx.bestFull}%` : "not attempted"}, external mock ${ctx.mockCounts.external > 0 ? `${ctx.bestExternal}%` : "none logged"}.`;
}

function flashcardsAnswer(ctx: GenieContext): string {
  return steps(
    `Flashcards: ${ctx.flashcardCount} cards in the deck, ${ctx.flashcardsReviewed} reviewed so far, ${ctx.flashcardsDue} due now. Here is how they work:`,
    [
      "Open 'Flashcards' in the left menu.",
      "Tap the card to reveal the answer.",
      "Grade yourself honestly: Again, Hard, Good or Easy.",
      "Cards graded 'Again' return in about 10 minutes, 'Hard' in a day, 'Good' in 3 days, and 'Easy' in a week — that is spaced repetition.",
    ],
  );
}

function bitesAnswer(ctx: GenieContext): string {
  return steps(
    `Bite-size lessons: ${ctx.bitesDone} of ${ctx.biteCount} done. Each one takes 5–10 minutes:`,
    [
      "Open 'Bite-size lessons' in the left menu.",
      "Tap a lesson card to flip it and read the bite.",
      "Tap 'New daily quiz' for a fresh set of questions on what you have covered.",
      "Every bite and flashcard you complete comes back at 1 day, 3 days, 7 days, then 14 days.",
    ],
  );
}

function planAnswer(ctx: GenieContext): string {
  return steps("Here is how to set your study plan:", [
    "Open 'Study plan' in the left menu.",
    `Pick your exam window (${ctx.examWindowLabel} is selected now) and your hours per week.`,
    "Tap 'Set my plan' — the app builds your weeks, with a review week every fifth week and a mock at about 70% of the way.",
    `The plan aims for the ~${ctx.targetHoursLabel}-hour target. Study weeks are built around your weakest ${ctx.sectionLabel.toLowerCase()}s first.`,
  ]);
}

function resetAnswer(): string {
  return steps("Here is how to reset your progress:", [
    "Find the 'Reset progress' button at the bottom of the left menu, under the Coverage and Readiness bars.",
    "Tap it once — it turns into 'Click again to confirm reset'. You have 6 seconds.",
    "Tap it again to confirm. This clears your sections, hours, practice, mocks, bites and flashcards for all five exams — it cannot be undone.",
  ]);
}

/* ---------------- Knowledge base ---------------- */

type AnswerFn = (ctx: GenieContext) => string;

interface Intent {
  id: string;
  keywords: string[];
  answer: AnswerFn | string;
}

function fixed(text: string): AnswerFn {
  return () => text;
}

const INTENTS: Intent[] = [
  {
    id: "greeting",
    keywords: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"],
    answer: (ctx) => greetingFor(ctx),
  },
  {
    id: "readiness",
    keywords: [
      "how ready", "readiness", "am i ready", "my score", "my progress",
      "how am i doing", "how am i", "ready for the exam",
    ],
    answer: readinessAnswer,
  },
  {
    id: "weakest",
    keywords: [
      "weakest", "what should i study", "what to study", "what next",
      "study next", "focus on", "where should i focus", "which topic",
      "which section", "which domain",
    ],
    answer: weakestAnswer,
  },
  {
    id: "coverage",
    keywords: ["coverage", "how much have i done", "how far", "how far along"],
    answer: coverageAnswer,
  },
  {
    id: "drill",
    keywords: ["drill", "topic drill"],
    answer: (ctx) =>
      steps(
        `Here is exactly how to take a topic drill (${ctx.sectionLabel} drill, Rung 1 of the test ladder):`,
        [
          "Open 'Practice & mock' in the left menu.",
          `Under 'Rung 1 — Topic drill', pick a ${ctx.sectionLabel.toLowerCase()} from the dropdown.`,
          "Tap 'Start drill' — you get 5 questions on that one topic, untimed.",
          "Answer all 5, then tap the 'Submit drill' button.",
          `You need 60% (3 out of 5) to pass. Passing one drill unlocks Rung 2, the mixed set${ctx.drillPassed > 0 ? ` — you have already passed ${ctx.drillPassed}, so the mixed set is open for you.` : "."}`,
        ],
      ),
  },
  {
    id: "mixed",
    keywords: ["mixed set", "mixed"],
    answer: (ctx) =>
      steps("Here is exactly how to take a mixed set (Rung 2 of the test ladder):", [
        "Open 'Practice & mock' in the left menu.",
        "Find 'Rung 2 — Mixed set'. It unlocks after you pass any one topic drill (Rung 1).",
        "Tap 'Start mixed set (20)' — 20 questions across all topics, untimed.",
        `Answer all 20 and submit. Score at or above the ${ctx.benchmarkName} to pass — that unlocks Rung 3, the timed mock${ctx.mockCounts.mixed > 0 ? `. Your best mixed set so far is ${ctx.bestMixed}%.` : "."}`,
      ]),
  },
  {
    id: "timed",
    keywords: ["timed mock", "timed", "mock test", "mock exam"],
    answer: (ctx) =>
      steps("Here is exactly how to take a timed mock (Rung 3 of the test ladder):", [
        "Open 'Practice & mock' in the left menu.",
        "Find 'Rung 3 — Timed mock'. It unlocks after you pass a mixed set (Rung 2).",
        `Tap 'Start timed mock — 20 questions, ${fmtClock(timedMockSeconds(ctx.exam))}'. You get 20 questions with ${TIMED_PACE_SECONDS[ctx.exam]} seconds each — the real exam pace — and a ${fmtClock(timedMockSeconds(ctx.exam))} countdown. You may pause this practice mock (questions hide while paused), but a paused pass does not unlock Rung 4 or count toward readiness.`,
        "Answer as many as you can before the timer ends. The mock submits itself when time runs out, and written answers are scored after the clock stops.",
        `Review every wrong answer afterwards — the explanation shows under each question. Score at or above the ${ctx.benchmarkName} to pass and unlock Rung 4, the full mock${(ctx.timedEligibleCount ?? ctx.mockCounts.timed) > 0 ? `. Your best unpaused timed mock so far is ${ctx.bestTimed}%.` : ctx.mockCounts.timed > 0 ? ". You have a paused timed attempt — it counts as taken, but only an unpaused pass unlocks Rung 4." : "."}`,
      ]),
  },
  {
    id: "full",
    keywords: ["full mock", "full simulation", "full exam", "full test"],
    answer: (ctx) => {
      // Derived from the same plan the clock runs (pace equalisation
      // Dec 24 2026) — no hardcoded sitting lengths to rot.
      const plan = mockPlan(ctx.exam, "full", ctx.mockBankCounts);
      const sim = mockPlan(ctx.exam, "simulation", ctx.mockBankCounts);
      const copy = fullMockCopy(ctx.exam, plan, ctx.exam === "cpa" ? plan.presented : ctx.questionBank);
      return steps(
        `Here is exactly how to take the full mock (Rung 4 — ${copy.detail}):`,
        [
          "Open 'Practice & mock' in the left menu.",
          "Find the Rung 4 full mock card. It unlocks after you pass a timed mock (Rung 3).",
          ctx.exam === "cfa"
            ? `Tap 'Start full mock' — two sessions of ${plan.questionsPerSession} questions, ${durationLabel(plan.sessionSeconds)} each at the real ${plan.paceSeconds}-second pace, with a real 30-minute break. No pause; refresh resumes against the clock.`
            : ctx.exam === "cpa"
              ? `Tap 'Start full mock' and sit the section in one ${durationLabel(plan.sessionSeconds)} sitting — ${plan.presented} questions plus the task-based simulation. No pause; refresh resumes against the clock.`
              : `Tap 'Start full mock' and sit it in one go — ${plan.presented} questions, ${durationLabel(plan.sessionSeconds)} on the clock at ${plan.paceSeconds} seconds a question, the real exam pace. No pause; refresh resumes against the clock.`,
          `The Exam simulation below it runs the same pace (${sim.presented} MCQs, ${durationLabel(sim.sessionSeconds)}${ctx.exam === "cfa" ? " a session" : ""}) and is the MCQ-only exam-day predictor; the full mock adds written knowledge checks for coverage.`,
          `Review every wrong answer afterwards. Score at or above the ${ctx.benchmarkName} and you are exam-day ready${ctx.mockCounts.full > 0 ? `. Your best full mock so far is ${ctx.bestFull}%.` : "."}`,
          copy.note,
        ],
      );
    },
  },
  {
    id: "external",
    keywords: [
      "external mock", "log a mock", "log mock", "log my mock",
      "kaplan", "schweser", "uworld", "provider mock", "provider site",
    ],
    answer: (ctx) =>
      steps("Here is exactly how to log a mock you took on a provider's site (Rung 5 — External mock):", [
        "Open 'Practice & mock' in the left menu and scroll to the bottom card, 'External mocks — taken on a provider's site'.",
        "Pick the provider from the 'Provider / site' dropdown (Kaplan Schweser, UWorld, AnalystPrep, or Other).",
        "Type your score in the 'Score (%)' box, e.g. 72, and pick the date you took it.",
        `Tap 'Log mock'. It is saved as an External mock and feeds your readiness exactly like an in-app mock${ctx.mockCounts.external > 0 ? ` — your best external mock so far is ${ctx.bestExternal}%.` : "."}`,
        "To remove one later, tap the small delete button next to it in the logged list.",
      ]),
  },
  {
    id: "ladder",
    keywords: ["ladder", "test ladder", "rung", "unlock", "locked"],
    answer: (ctx) => {
      const lock = `Your ladder now: Rung 1 drill ${ctx.ladderUnlocked.drill ? "open" : "locked"} · Rung 2 mixed set ${ctx.ladderUnlocked.mixed ? "open" : "locked — pass a drill first"} · Rung 3 timed mock ${ctx.ladderUnlocked.timed ? "open" : "locked — pass a mixed set first"} · Rung 4 full mock ${ctx.ladderUnlocked.full ? "open" : "locked — pass a timed mock first"} · Rung 5 external mock always open.`;
      return (
        steps(
          "The progressive test ladder climbs one rung at a time — each rung unlocks when the one below it is passed:",
          [
            `Rung 1 — Topic drill: 5 questions on one ${ctx.sectionLabel.toLowerCase()}, pass at 60%.`,
            `Rung 2 — Mixed set: 20 questions across all ${ctx.sectionLabel.toLowerCase()}s, pass at the ${ctx.benchmarkName}.`,
            `Rung 3 — Timed mock: 20 questions, ${TIMED_PACE_SECONDS[ctx.exam]} seconds each (${fmtClock(timedMockSeconds(ctx.exam))}), pass at the ${ctx.benchmarkName}. Pause is allowed for practice, but only an unpaused pass unlocks Rung 4.`,
            "Rung 4 — Full mock: the whole exam format in one sitting, at the real per-question pace.",
            "Rung 5 — External mock: log a score from a provider's site; it feeds readiness like an in-app mock.",
          ],
        ) + `\n\n${lock}`
      );
    },
  },
  {
    id: "syllabus-overview",
    keywords: [
      "syllabus", "curriculum", "what topics", "topics covered",
      "exam topics", "what does the exam cover", "topics are on the exam",
      "what is on the exam", "what does the syllabus cover",
    ],
    answer: syllabusOverviewAnswer,
  },
  {
    id: "exam-date",
    keywords: [
      "when is my exam", "exam date", "exam window", "when is the exam",
      "registration", "register", "reschedule", "scheduling", "deadline",
      "when do i", "exam day",
    ],
    answer: examDateAnswer,
  },
  {
    id: "hours",
    keywords: ["hours", "study hours", "log hours", "how many hours"],
    answer: hoursAnswer,
  },
  {
    id: "practice",
    keywords: ["practice question", "practice questions", "accuracy", "how many questions", "question bank", "bank question"],
    answer: practiceAnswer,
  },
  {
    id: "flashcards",
    keywords: ["flashcard", "flashcards", "flash card", "spaced repetition"],
    answer: flashcardsAnswer,
  },
  {
    id: "bites",
    keywords: ["bite", "bites", "bite-size", "daily quiz", "lesson", "lessons"],
    answer: bitesAnswer,
  },
  {
    id: "plan",
    keywords: ["study plan", "my plan", "set my plan", "plan my study", "schedule my study"],
    answer: planAnswer,
  },
  {
    id: "reset",
    keywords: ["reset", "start over", "clear my progress", "delete my progress"],
    answer: resetAnswer,
  },
  {
    id: "format",
    keywords: ["exam format", "how many questions are on the exam", "how long is the exam", "format of the exam", "sessions"],
    answer: (ctx) =>
      ctx.cfaFacts
        ? withDisclaimer(`Exam format: ${ctx.cfaFacts.format}`)
        : "I only have the exam format saved for the CFA track — switch to the CFA track at the top of the left menu and ask me again.",
  },
  {
    // After "format": on a tie ("how many questions are on the exam")
    // the format answer wins; bank phrasings still reach this intent.
    id: "bank-total",
    keywords: [
      "question bank", "how many questions", "total questions",
      "questions in total", "how many practice questions are there",
      "how big is the bank", "bank size",
    ],
    answer: bankTotalAnswer,
  },
  {
    id: "fees",
    keywords: ["fee", "fees", "cost", "how much does it cost", "price", "registration fee"],
    answer: (ctx) =>
      ctx.cfaFacts
        ? withDisclaimer(`Fees: ${ctx.cfaFacts.fees}`)
        : "I only have the fees saved for the CFA track — switch to the CFA track at the top of the left menu and ask me again.",
  },
  {
    id: "calculators",
    keywords: ["calculator", "calculators", "ba ii", "hp 12c"],
    answer: (ctx) =>
      ctx.cfaFacts
        ? withDisclaimer(`Approved calculators: ${ctx.cfaFacts.calculators}`)
        : "I only have the approved calculators saved for the CFA track — switch to the CFA track at the top of the left menu and ask me again.",
  },
  {
    id: "pass-rate",
    keywords: ["pass rate", "pass rates", "passing score", "minimum passing", "mps", "how hard is it to pass"],
    answer: (ctx) =>
      ctx.cfaFacts
        ? withDisclaimer(`Pass rates: ${ctx.cfaFacts.passRates}\n\nMinimum passing score: ${ctx.cfaFacts.mps}`)
        : "I only have pass rates saved for the CFA track — switch to the CFA track at the top of the left menu and ask me again.",
  },
  {
    id: "results",
    keywords: ["results", "when do results come", "result date", "score release"],
    answer: (ctx) =>
      ctx.cfaFacts
        ? withDisclaimer(`Results: ${ctx.cfaFacts.results}`)
        : "I only have the results timing saved for the CFA track — switch to the CFA track at the top of the left menu and ask me again.",
  },
];

const FALLBACK =
  "I can only answer from this app's own data — your readiness, your weakest areas, how each feature works, and your exam dates. Try asking 'How ready am I?'";

const SYLLABUS_KWS = [
  "syllabus", "curriculum", "what does it cover", "what is covered",
  "what does the syllabus", "covers", "cover for", "what is in",
  "what do i need to know", "topics in",
];
const BANK_COUNT_KWS = [
  "how many practice questions", "how many questions", "question count",
  "questions are there", "questions in the bank", "questions for",
  "questions on",
];

/**
 * Bank-total phrasings — questions about the size of the whole bank.
 * Pre-routed before intent matching: the "practice" intent's
 * "practice question(s)" keywords would otherwise out-score these
 * (they hit twice on one phrase) and answer with progress instead of
 * the bank size. All of these mean the bank itself, never progress —
 * "how many questions have I answered" contains none of them.
 */
const BANK_TOTAL_KWS = [
  "how many practice questions are there",
  "questions in total",
  "how big is the question bank",
  "how big is the bank",
  "questions are in the bank",
  "questions in the bank",
  "total questions in the bank",
];

/**
 * Answer a user question from the live context and the app's curated
 * content. A syllabus or bank-count question about one named area is
 * answered from the curation first; then a named area's readiness;
 * then a bank-total question (whole-bank size); then the best
 * keyword-matching intent; then the fallback.
 */
export function answerQuestion(text: string, ctx: GenieContext): { text: string } {
  const lower = text.toLowerCase();
  const area = findArea(text, ctx);
  if (area && SYLLABUS_KWS.some((kw) => lower.includes(kw))) {
    return { text: syllabusAreaAnswer(area, ctx) };
  }
  if (area && BANK_COUNT_KWS.some((kw) => lower.includes(kw))) {
    return { text: bankAreaAnswer(area, ctx) };
  }
  if (area) return { text: areaAnswer(area, ctx) };
  if (BANK_TOTAL_KWS.some((kw) => lower.includes(kw))) {
    return { text: bankTotalAnswer(ctx) };
  }
  let best: Intent | null = null;
  let bestHits = 0;
  for (const intent of INTENTS) {
    let hits = 0;
    for (const kw of intent.keywords) {
      if (kw && lower.includes(kw)) hits++;
    }
    if (hits > bestHits) {
      bestHits = hits;
      best = intent;
    }
  }
  if (best && bestHits > 0) {
    const fn = best.answer;
    return { text: typeof fn === "function" ? fn(ctx) : fn };
  }
  return { text: FALLBACK };
}

/* ---------------- Live Talk snapshot + tool ---------------- */

/** The model's only source of numbers: the app's live state as plain text. */
export function buildLiveSnapshot(ctx: GenieContext): string {
  const lines: string[] = [];
  lines.push(`Exam: ${ctx.examName}. Readiness ${ctx.readiness}/100 (${ctx.verdictLabel}) — coverage ${ctx.readinessParts.coverage}/40, hours ${ctx.readinessParts.hours}/25, accuracy ${ctx.readinessParts.accuracy}/20, best mock ${ctx.readinessParts.mock}/15.`);
  lines.push(
    `Coverage ${ctx.coveragePct}% (${ctx.topicsDone} of ${ctx.topicsTotal} ${ctx.sectionLabel.toLowerCase()}s finished). Hours ${Math.round(ctx.hoursLogged)} of ${ctx.targetHoursLabel}. Practice ${ctx.practiceAnswered} bank questions at ${ctx.practiceAccuracy}% correct; ${ctx.attemptsAnswered} questions answered in total.`,
  );
  const bestMock = Math.max(ctx.bestTimed, ctx.bestFull, ctx.bestExternal);
  lines.push(
    `Best mock: ${ctx.mockExamsTaken > 0 ? `${bestMock}%` : "none yet"} (benchmark ${ctx.benchmarkName}); best mixed set ${ctx.mockCounts.mixed > 0 ? `${ctx.bestMixed}%` : "not attempted"}; ${ctx.mockExamsTaken} mock exam(s) taken. Weakest areas: ${ctx.weakest.length ? ctx.weakest.map((w) => `${w.name} ${w.readiness}%`).join(", ") : "not known yet"}.`,
  );
  lines.push(
    `Ladder: drill ${ctx.ladderUnlocked.drill ? "open" : "locked"}, mixed set ${ctx.ladderUnlocked.mixed ? "open" : "locked"}, timed mock ${ctx.ladderUnlocked.timed ? "open" : "locked"}, full mock ${ctx.ladderUnlocked.full ? "open" : "locked"}, external mock always open.`,
  );
  if (ctx.exam === "cfa" && ctx.daysToExam !== null) {
    lines.push(
      `Exam window: ${ctx.examWindowLabel}, ${ctx.examWindowDates}. ${ctx.examWindowRegistration}. ${ctx.examWindowScheduling}. ${ctx.examWindowReschedule}. ${ctx.daysToExam >= 0 ? `${ctx.daysToExam} days to go.` : "That window has passed."}`,
    );
  } else {
    lines.push(`Exam scheduling: year-round — book when readiness is 80+.`);
  }
  if (ctx.areas.length) {
    lines.push(
      `Per-area (readiness / completion / practice answered; weight; exam questions): ` +
        ctx.areas
          .map(
            (a) =>
              `${a.name} ${a.readiness}% / ${a.completion}% / ${a.questionsAnswered} of ${a.questionsTotal} (${a.accuracy === null ? "no answers yet" : `${a.accuracy}% correct`}); weight ${a.weight} (${a.weightNote}), exam ${a.questionsLabel}, study ${a.hoursLabel}`,
          )
          .join("; ") +
        ".",
    );
    lines.push(
      `Syllabus curation (use for "what does the syllabus cover" questions): ` +
        ctx.areas
          .map((a) => `${a.name}: ${a.summary && a.summary.length ? a.summary[0] : ""} Remember: ${a.rememberThis}`)
          .join(" | "),
    );
  }
  lines.push(
    `Question bank ${ctx.questionBank} questions (${ctx.syllabusLabel}). Flashcards ${ctx.flashcardCount}, ${ctx.flashcardsReviewed} reviewed, ${ctx.flashcardsDue} due now. Bite-size lessons ${ctx.bitesDone} of ${ctx.biteCount} done.`,
  );
  const fullPlan = mockPlan(ctx.exam, "full", ctx.mockBankCounts);
  const simPlan = mockPlan(ctx.exam, "simulation", ctx.mockBankCounts);
  lines.push(
    `Full mock (Rung 4): ${fullPlan.presented} questions presented${fullPlan.sessions > 1 ? ` over ${fullPlan.sessions} sessions` : ""}, ${durationLabel(fullPlan.sessionSeconds)}${fullPlan.sessions > 1 ? " a session" : ""} on the clock${fullPlan.paceSeconds ? ` at ${fullPlan.paceSeconds} seconds a question` : " (fixed sitting)"}, incl. written knowledge checks. Exam simulation: ${simPlan.presented} MCQs, ${durationLabel(simPlan.sessionSeconds)}${simPlan.sessions > 1 ? " a session" : ""}, same pace, MCQ-only exam-day predictor. Best full mock ${ctx.mockCounts.full > 0 ? `${ctx.bestFull}%` : "not attempted"} (equalised-pace results set the best once one exists).`,
  );
  return lines.join("\n");
}

/**
 * System instruction for the Live session. The snapshot is the model's
 * only source of numbers — it must never invent a date, fee or score,
 * and must say when data is missing.
 */
export function buildLiveSystemInstruction(snapshot: string): string {
  return [
    `You are Genie, the voice helper inside the Exam Prep app (CFA Level I, US CPA, CISM and CISSP study tracks). Reply in English. Keep spoken replies short — one or two sentences where possible, plain numbers, no markdown, no lists unless asked.`,
    `Use ONLY the numbers in the live snapshot below, and numbers returned by the getProgressSnapshot tool. Never invent a date, fee, score, percentage or question count. If a number is missing or the user has not done anything yet, say so plainly instead of guessing.`,
    `This is an independent study aid, not affiliated with or endorsed by CFA Institute, the AICPA / NASBA, ISACA or ISC2. Say that once in your first reply of the session, briefly. Tell the user to confirm dates, fees and rules at the official site before registering or paying.`,
    `If the user asks how to use a feature (topic drill, mixed set, timed mock, full mock, exam simulation, external mock, flashcards, bite-size lessons, study plan, logging hours), explain the steps briefly, naming the app's real buttons.`,
    `Live snapshot (data as stated inside it):\n${snapshot}`,
  ].join("\n\n");
}

/**
 * Execute the getProgressSnapshot tool call client-side, against the
 * already-loaded app context — zero extra API cost. Returns a plain
 * JSON object the model can read.
 */
export function executeProgressSnapshot(
  ctx: GenieContext,
  args: Record<string, unknown>,
): Record<string, unknown> {
  const include = Array.isArray(args.include)
    ? (args.include as unknown[]).map(String)
    : null;
  const want = (section: string) => !include || include.includes(section);
  const out: Record<string, unknown> = {
    exam: ctx.examName,
    readiness: ctx.readiness,
    verdict: ctx.verdictLabel,
  };
  if (want("readiness")) {
    out.readinessParts = ctx.readinessParts;
    out.coveragePct = ctx.coveragePct;
    out.topicsDone = ctx.topicsDone;
    out.topicsTotal = ctx.topicsTotal;
    out.hoursLogged = Math.round(ctx.hoursLogged);
    out.targetHoursLabel = ctx.targetHoursLabel;
    out.practiceAnswered = ctx.practiceAnswered;
    out.practiceAccuracy = ctx.practiceAccuracy;
    out.attemptsAnswered = ctx.attemptsAnswered;
    out.weakest = ctx.weakest;
  }
  if (want("areas")) {
    const wanted = Array.isArray(args.areas)
      ? (args.areas as unknown[]).map(String)
      : null;
    out.areas = ctx.areas
      .filter(
        (a) =>
          !wanted ||
          wanted.some((w) => a.name.toLowerCase().includes(w.toLowerCase())),
      )
      .map((a) => ({
        name: a.name,
        weight: a.weight,
        weightNote: a.weightNote,
        questionsLabel: a.questionsLabel,
        hoursLabel: a.hoursLabel,
        summary: a.summary,
        rememberThis: a.rememberThis,
        readiness: a.readiness,
        completion: a.completion,
        guideDone: a.guideDone,
        questionsAnswered: a.questionsAnswered,
        questionsTotal: a.questionsTotal,
        accuracy: a.accuracy,
        bitesDone: a.bitesDone,
        bitesTotal: a.bitesTotal,
      }));
  }
  if (want("mocks")) {
    out.bestTimed = ctx.bestTimed;
    out.bestMixed = ctx.bestMixed;
    out.bestFull = ctx.bestFull;
    out.bestExternal = ctx.bestExternal;
    out.mockExamsTaken = ctx.mockExamsTaken;
    out.benchmarkName = ctx.benchmarkName;
    out.ladderUnlocked = ctx.ladderUnlocked;
  }
  if (want("exam")) {
    out.examWindow = {
      label: ctx.examWindowLabel,
      dates: ctx.examWindowDates,
      registration: ctx.examWindowRegistration,
      scheduling: ctx.examWindowScheduling,
      reschedule: ctx.examWindowReschedule,
      status: ctx.examWindowStatus,
      daysToExam: ctx.daysToExam,
    };
    if (ctx.cfaFacts) out.cfaFacts = ctx.cfaFacts;
  }
  return out;
}
