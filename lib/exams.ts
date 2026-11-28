// Unified config so one app serves both exams.
// CFA data lives in lib/data.ts + lib/questions.ts; CPA data in lib/cpa.ts +
// lib/cpa-questions.ts; bites in lib/bites.ts; training in lib/training.ts.

import { TOPICS, EXAM_WINDOWS, FACTS, type Topic, type ExamWindow } from "./data";
import { QUESTIONS, FLASHCARDS, type Question, type Flashcard } from "./questions";
import { CPA_SECTIONS, CPA_FACTS, DISCIPLINES, type CpaSection, type Discipline } from "./cpa";
import { CPA_QUESTIONS, CPA_TBS, CPA_FLASHCARDS, type TbsTask } from "./cpa-questions";
import { BITES, type Bite } from "./bites";
import {
  CFA_PROVIDERS,
  CPA_PROVIDERS,
  CFA_PROVIDER_NOTE,
  CPA_PROVIDER_NOTE,
  CFA_METHOD,
  CPA_METHOD,
  CFA_METHOD_INTRO,
  CPA_METHOD_INTRO,
  type Provider,
  type MethodPhase,
} from "./training";

export type ExamId = "cfa" | "cpa";

export interface ExamConfig {
  id: ExamId;
  name: string;
  short: string;
  tagline: string;
  storageKey: string;
  targetHours: number;
  targetHoursLabel: string;
  mockBenchmark: number;
  benchmarkName: string;
  benchmarkNote: string;
  sections: Topic[];
  questions: Question[];
  flashcards: Flashcard[];
  bites: Bite[];
  tbs: TbsTask[];
  providers: Provider[];
  providerNote: string;
  method: MethodPhase[];
  methodIntro: string;
  sectionLabel: string;
  sectionsLabel: string;
  guideLabel: string;
  formulaLabel: string;
  enrollLabel: string;
  enrollAction: string;
  footerNote: string;
}

export const CFA_CONFIG: ExamConfig = {
  id: "cfa",
  name: "CFA Level I",
  short: "CFA",
  tagline: "Your road to exam day",
  storageKey: "cfa-prep-v1",
  targetHours: 300,
  targetHoursLabel: "~300",
  mockBenchmark: 70,
  benchmarkName: "70% prep benchmark",
  benchmarkNote:
    "The 70% mock target used in this app is guidance from prep providers, not an official CFA Institute figure. CFA Institute does not publish a pass percentage; the minimum passing score is 1600 on the 1000–1900 scale.",
  sections: TOPICS,
  questions: QUESTIONS,
  flashcards: FLASHCARDS,
  bites: BITES.filter((b) => b.exam === "cfa"),
  tbs: [],
  providers: CFA_PROVIDERS,
  providerNote: CFA_PROVIDER_NOTE,
  method: CFA_METHOD,
  methodIntro: CFA_METHOD_INTRO,
  sectionLabel: "Topic",
  sectionsLabel: "topics",
  guideLabel: "Topic guides",
  formulaLabel: "Formula sheet",
  enrollLabel: "Enrolled for the exam",
  enrollAction: "Mark myself enrolled",
  footerNote:
    "CFA Level I Prep — independent study aid, not affiliated with or endorsed by CFA Institute. CFA® and Chartered Financial Analyst® are trademarks of CFA Institute. Exam facts verified Nov 28, 2026 — confirm dates, fees, and rules at cfainstitute.org before registering. Your progress is stored only in this browser (localStorage); nothing is sent anywhere.",
};

export const CPA_CONFIG: ExamConfig = {
  id: "cpa",
  name: "US CPA",
  short: "CPA",
  tagline: "Your road to licensure",
  storageKey: "cpa-prep-v1",
  targetHours: 400,
  targetHoursLabel: "~350–450",
  mockBenchmark: 75,
  benchmarkName: "75 passing score",
  benchmarkNote:
    "The passing score is 75 on a 0–99 scale — a scaled score, not a percentage of correct answers. This app's mock target of 75% correct is a practice yardstick only; it is not the same as the scaled passing score.",
  sections: CPA_SECTIONS,
  questions: CPA_QUESTIONS,
  flashcards: CPA_FLASHCARDS,
  bites: BITES.filter((b) => b.exam === "cpa"),
  tbs: CPA_TBS,
  providers: CPA_PROVIDERS,
  providerNote: CPA_PROVIDER_NOTE,
  method: CPA_METHOD,
  methodIntro: CPA_METHOD_INTRO,
  sectionLabel: "Section",
  sectionsLabel: "sections",
  guideLabel: "Section guides",
  formulaLabel: "Rules & formulas",
  enrollLabel: "Applied to my state board",
  enrollAction: "Mark application submitted",
  footerNote:
    "US CPA Prep — independent study aid, not affiliated with or endorsed by the AICPA or NASBA. Exam facts verified Nov 28, 2026 — confirm dates, fees, and rules with the AICPA / NASBA and your own state board of accountancy before registering. Your progress is stored only in this browser (localStorage); nothing is sent anywhere.",
};

export const EXAMS: Record<ExamId, ExamConfig> = { cfa: CFA_CONFIG, cpa: CPA_CONFIG };

export { TOPICS, EXAM_WINDOWS, FACTS, CPA_SECTIONS, CPA_FACTS, DISCIPLINES };
export type { Topic, ExamWindow, CpaSection, Discipline, Question, Flashcard, TbsTask, Bite, Provider, MethodPhase };
