// Unified config so one app serves five exams.
// CFA data lives in lib/data.ts + lib/questions.ts; CPA data in lib/cpa.ts +
// lib/cpa-questions.ts; CISM data in lib/cism.ts + lib/cism-questions.ts +
// lib/cism-bites.ts + lib/cism-training.ts; CISSP data in lib/cissp.ts +
// lib/cissp-questions.ts + lib/cissp-bites.ts + lib/cissp-training.ts;
// Databricks data in lib/databricks.ts + lib/databricks-questions.ts +
// lib/databricks-training.ts.
// Bites for CFA/CPA live in lib/bites.ts; training in lib/training.ts.

import { TOPICS, EXAM_WINDOWS, FACTS, type Topic, type ExamWindow } from "./data";
import { QUESTIONS, FLASHCARDS, type Question, type Flashcard } from "./questions";
import { CPA_SECTIONS, CPA_FACTS, DISCIPLINES, type CpaSection, type Discipline } from "./cpa";
import { CPA_QUESTIONS, CPA_TBS, CPA_FLASHCARDS, type TbsTask } from "./cpa-questions";
import { CISM_SECTIONS, CISM_FACTS, type SecurityFacts } from "./cism";
import { CISM_QUESTIONS, CISM_FLASHCARDS } from "./cism-questions";
import { CISM_BITES } from "./cism-bites";
import { CISM_PROVIDERS, CISM_PROVIDER_NOTE, CISM_METHOD, CISM_METHOD_INTRO } from "./cism-training";
import { CISSP_SECTIONS, CISSP_FACTS } from "./cissp";
import { CISSP_QUESTIONS, CISSP_FLASHCARDS } from "./cissp-questions";
import { CISSP_BITES } from "./cissp-bites";
import { CISSP_PROVIDERS, CISSP_PROVIDER_NOTE, CISSP_METHOD, CISSP_METHOD_INTRO } from "./cissp-training";
import { DATABRICKS_SECTIONS, DATABRICKS_FACTS } from "./databricks";
import { DATABRICKS_QUESTIONS, DATABRICKS_FLASHCARDS } from "./databricks-questions";
import { DATABRICKS_BITES } from "./databricks-bites";
import { DATABRICKS_PROVIDERS, DATABRICKS_PROVIDER_NOTE, DATABRICKS_METHOD, DATABRICKS_METHOD_INTRO, DATABRICKS_RESOURCES } from "./databricks-training";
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

export type ExamId = "cfa" | "cpa" | "cism" | "cissp" | "databricks";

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
  syllabusLabel: string;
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
  // Per-exam copy used by the shared UI (page.tsx).
  sidebarBlurb: string;
  journeyDestination: string;
  enrollSub: string;
  examDaySub: string;
  mockPaceLabel: string;
  endorsementLabel: string;
  endorsementSub: string;
  registerAction: string;
  hoursBlurb: string;
  notProductNote: string;
  guideSearchPlaceholder: string;
  guideFootnote: string;
  practiceSourceName: string;
  trainingFreeNote: string;
  trainingTimeNote: string;
  trainingChoose: string;
  formulaPlaceholder: string;
  guideAlertNote: string;
  fullMockName: string;
  fullMockDetail: string;
  fullMockJourneyName: string;
  fullMockJourneyDetail: string;
  fullMockNote: string;
  fullMockSeconds: number;
  extProviders?: string[];
  // Providers that actually sell timed mocks for this exam, offered in
  // the external-mock log form. Defaults to the training providers when
  // unset (CFA/CPA/CISM/CISSP). Databricks is set explicitly: its
  // training list is courses and docs, not mock sellers.
  facts: SecurityFacts | null;
  // Optional: verified official + community resource links, shown on the
  // Study Plan view. Only exams with verified links set this.
  resources?: { label: string; url: string; note: string; kind: "official" | "community" }[];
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
  syllabusLabel: "CFA Institute curriculum",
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
  sidebarBlurb:
    "2027 exam · 180 questions · ~300 study hours. Facts verified Nov 28, 2026 — confirm against CFA Institute before registering.",
  journeyDestination: "exam day",
  enrollSub: "Registered with CFA Institute for your window",
  examDaySub: "",
  mockPaceLabel: "20 questions at the real 90-second pace",
  endorsementLabel: "",
  endorsementSub: "",
  registerAction: "Register for your exam window with CFA Institute — check the deadlines in the Exam guide first.",
  hoursBlurb: "CFA Institute recommends about 300 hours of study.",
  notProductNote:
    "Not a CFA Institute product. This app is an independent study aid — verify exam dates, fees, and rules at cfainstitute.org before registering.",
  guideSearchPlaceholder: "e.g. bonds, ethics, DuPont…",
  guideFootnote:
    "Weights are the 2027 CFA Institute topic weights — they changed from 2026 (notably Ethics down from 15–20% and Quantitative Methods up from 6–9%). Question counts are the weight applied to 180 questions. Study hours are the weight applied to the ~300-hour recommendation.",
  practiceSourceName: "CFA Institute",
  trainingFreeNote: "the CFA Institute curriculum and Learning Ecosystem come with registration",
  trainingTimeNote: "Aim for 1,500–3,000 practice questions in total.",
  trainingChoose: "video-led (Mark Meldrum) or text-led (Kaplan Schweser)",
  formulaPlaceholder: "e.g. CAPM, duration, DuPont…",
  guideAlertNote: "CFA Institute can change them — confirm every date and fee at cfainstitute.org before you pay or book travel.",
  fullMockName: "Full mock",
  fullMockDetail: "2 sessions × 25 questions",
  fullMockJourneyName: "Full mock — 50-question rehearsal (2 sessions × 25)",
  fullMockJourneyDetail: "Two 135-minute sessions, as on exam day (this app's question bank)",
  fullMockNote:
    "Two sessions of 25 questions at the real 90-second pace — a 50-question rehearsal of the 180-question exam format, using this app's question bank. A full 180-question mock needs a training provider's question bank; this rehearses the format, the stamina, and the break.",
  fullMockSeconds: 2250,
  facts: null,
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
  benchmarkName: "75% practice target",
  syllabusLabel: "AICPA Blueprint",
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
  sidebarBlurb:
    "CPA Evolution · 4 sections · 16 hours · ~350–450 study hours. Facts verified Nov 28, 2026 — confirm with AICPA / NASBA and your state board before registering.",
  journeyDestination: "licensure",
  enrollSub: "Applied to my state board",
  examDaySub: "",
  mockPaceLabel: "20 questions at the real 90-second pace",
  endorsementLabel: "",
  endorsementSub: "",
  registerAction: "Apply to your state Board of Accountancy.",
  hoursBlurb: "Prep providers estimate about 350–450 hours across the four sections.",
  notProductNote:
    "Not an AICPA or NASBA product. This app is an independent study aid — verify exam dates, fees, and rules with the AICPA / NASBA and your state board before registering.",
  guideSearchPlaceholder: "e.g. audit, leases, SOC…",
  guideFootnote:
    "Formats and blueprint weights are from the 2026 Blueprints (effective Jan 1, 2026); the 2027 Blueprints keep the same weights. Study hours are prep-provider estimates, not official figures. Each section is 4 hours with 5 testlets.",
  practiceSourceName: "AICPA",
  trainingFreeNote: "the AICPA publishes the Blueprints and sample tests for free",
  trainingTimeNote: "Aim for as many MCQs and TBSs as you can finish — simulations are half your score.",
  trainingChoose: "video-led (Becker) or text-led (Gleim)",
  formulaPlaceholder: "e.g. audit risk, WACC, variance…",
  guideAlertNote: "The AICPA, NASBA and your state board can change them — confirm every date and fee with your state board before you pay or book travel.",
  fullMockName: "Full simulation",
  fullMockDetail: "4 hours · MCQ + TBS",
  fullMockJourneyName: "Full section simulation — 4 hours",
  fullMockJourneyDetail: "MCQs plus task-based simulations, as on exam day",
  fullMockNote:
    "A full 4-hour section simulation: MCQs plus the task-based simulation task, as on exam day. Pick the section, then sit it in one go.",
  fullMockSeconds: 14400,
  facts: null,
};

export const CISM_CONFIG: ExamConfig = {
  id: "cism",
  name: "CISM",
  short: "CISM",
  tagline: "Your road to certification",
  storageKey: "cism-prep-v1",
  targetHours: 120,
  targetHoursLabel: "~120",
  mockBenchmark: 65,
  benchmarkName: "65% practice target",
  syllabusLabel: "ISACA CISM outline",
  benchmarkNote:
    "The passing score is 450 on a 200–800 scaled score — a scaled score, not a percentage of correct answers. Prep providers estimate ~65–70% correct is needed; this app's 65% practice target is a study yardstick only, not the scaled passing score.",
  sections: CISM_SECTIONS,
  questions: CISM_QUESTIONS,
  flashcards: CISM_FLASHCARDS,
  bites: CISM_BITES,
  tbs: [],
  providers: CISM_PROVIDERS,
  providerNote: CISM_PROVIDER_NOTE,
  method: CISM_METHOD,
  methodIntro: CISM_METHOD_INTRO,
  sectionLabel: "Domain",
  sectionsLabel: "domains",
  guideLabel: "Domain guides",
  formulaLabel: "Rules & formulas",
  enrollLabel: "Registered for the exam",
  enrollAction: "Mark myself registered",
  footerNote:
    "CISM Prep — independent study aid, not affiliated with or endorsed by ISACA. Exam facts verified Nov 28, 2026 — confirm dates, fees, and rules at isaca.org before registering. Your progress is stored only in this browser (localStorage); nothing is sent anywhere.",
  sidebarBlurb:
    "150 questions · 4 hours · ~120 study hours. Facts verified Nov 28, 2026 — confirm against ISACA before registering.",
  journeyDestination: "certification",
  enrollSub: "Registered with ISACA — PSI test centre or online with remote proctoring",
  examDaySub: "Booked at a PSI test centre or online — year-round scheduling",
  mockPaceLabel: "20 questions at exam pace (~96 seconds each on the real exam)",
  endorsementLabel: "Endorsement — apply within 5 years",
  endorsementSub: "5 years' security management experience (waivers up to 2 years) · US$50 application fee",
  registerAction: "Register for the exam with ISACA.",
  hoursBlurb: "Prep providers estimate about 120 hours over 12 weeks — roughly 10 hours a week.",
  notProductNote:
    "Not an ISACA product. This app is an independent study aid — verify exam dates, fees, and rules at isaca.org before registering.",
  guideSearchPlaceholder: "e.g. governance, risk, incident…",
  guideFootnote:
    "Domain weights are from the ISACA CISM outline effective Nov 3, 2026 (previously 17/20/33/30). Question counts are the weight applied to 150 questions. Study hours are the weight applied to the ~120-hour provider estimate.",
  practiceSourceName: "ISACA",
  trainingFreeNote: "ISACA publishes the exam outline and candidate guide for free",
  trainingTimeNote: "Aim for at least 1,000 practice questions in total — the official QAE database is the closest to the real exam.",
  trainingChoose: "video-led (Cybrary / Udemy) or text-led (ISACA CISM Review Manual)",
  formulaPlaceholder: "e.g. ALE, risk treatment, RACI…",
  guideAlertNote: "ISACA can change them — confirm every date and fee at isaca.org before you pay or book.",
  fullMockName: "Full simulation",
  fullMockDetail: "All 60 bank questions · 4 hours, timed — the real exam is 150 questions in 4 hours",
  fullMockJourneyName: "Full simulation — 60-question bank rehearsal",
  fullMockJourneyDetail: "Full question bank in one 4-hour sitting, as on exam day",
  fullMockNote:
    "A full-bank timed simulation: all 60 questions from this app's bank in one 4-hour sitting — a rehearsal of the real exam's 150-question, 4-hour structure, at the same pace. A literal 150-question mock needs a training provider's question bank.",
  fullMockSeconds: 14400,
  facts: CISM_FACTS,
};

export const CISSP_CONFIG: ExamConfig = {
  id: "cissp",
  name: "CISSP",
  short: "CISSP",
  tagline: "Your road to certification",
  storageKey: "cissp-prep-v1",
  targetHours: 120,
  targetHoursLabel: "~120",
  mockBenchmark: 70,
  benchmarkName: "70% practice target",
  syllabusLabel: "ISC2 CISSP outline",
  benchmarkNote:
    "The passing score is 700 on a 100–1,000 scaled score — a scaled score, not a percentage of correct answers. This app's 70% practice target is a study yardstick only; it is not the scaled passing score.",
  sections: CISSP_SECTIONS,
  questions: CISSP_QUESTIONS,
  flashcards: CISSP_FLASHCARDS,
  bites: CISSP_BITES,
  tbs: [],
  providers: CISSP_PROVIDERS,
  providerNote: CISSP_PROVIDER_NOTE,
  method: CISSP_METHOD,
  methodIntro: CISSP_METHOD_INTRO,
  sectionLabel: "Domain",
  sectionsLabel: "domains",
  guideLabel: "Domain guides",
  formulaLabel: "Rules & formulas",
  enrollLabel: "Registered for the exam",
  enrollAction: "Mark myself registered",
  footerNote:
    "CISSP Prep — independent study aid, not affiliated with or endorsed by ISC2. Exam facts verified Nov 28, 2026 — confirm dates, fees, and rules at isc2.org before registering. Your progress is stored only in this browser (localStorage); nothing is sent anywhere.",
  sidebarBlurb:
    "CAT · 100–150 items · up to 3 hours · ~120 study hours. Facts verified Nov 28, 2026 — confirm against ISC2 before registering.",
  journeyDestination: "certification",
  enrollSub: "Registered with ISC2 — book at a Pearson VUE centre",
  examDaySub: "Booked at a Pearson VUE test centre — year-round scheduling",
  mockPaceLabel: "20 questions at exam pace (about 72–108 seconds each on the real CAT exam)",
  endorsementLabel: "Endorsement — within 9 months",
  endorsementSub: "5 years' paid security work across 2+ domains · endorsed by an ISC2 member or ISC2",
  registerAction: "Register for the exam with ISC2.",
  hoursBlurb: "Prep providers estimate about 120 hours over 12 weeks — roughly 10 hours a week.",
  notProductNote:
    "Not an ISC2 product. This app is an independent study aid — verify exam dates, fees, and rules at isc2.org before registering.",
  guideSearchPlaceholder: "e.g. risk, IAM, cryptography…",
  guideFootnote:
    "Domain weights are from the ISC2 CISSP outline effective Apr 15, 2024 (current until Apr 14, 2027). Question counts are the weight applied to 100–150 adaptive items. Study hours are the weight applied to the ~120-hour provider estimate.",
  practiceSourceName: "ISC2",
  trainingFreeNote: "ISC2 publishes the exam outline and a free official practice test",
  trainingTimeNote: "Aim for at least 2,000 practice questions in total — and use a CAT simulator so the adaptive format feels familiar.",
  trainingChoose: "video-led (LinkedIn Learning / Pluralsight) or text-led (Sybex Official Study Guide)",
  formulaPlaceholder: "e.g. Bell-LaPadula, Kerberos, OSI…",
  guideAlertNote: "ISC2 can change them — confirm every date and fee at isc2.org before you pay or book. A new outline takes effect Apr 15, 2027 — check it if you book after that date.",
  fullMockName: "Full simulation",
  fullMockDetail: "All 120 bank questions · 3 hours, timed — the real exam is a 100–150-item adaptive (CAT) sitting of up to 3 hours",
  fullMockJourneyName: "Full simulation — 120-question bank rehearsal",
  fullMockJourneyDetail: "Full question bank in one 3-hour sitting, as on exam day",
  fullMockNote:
    "A full-bank timed simulation: all 120 questions from this app's bank in one 3-hour sitting — a rehearsal of the real exam's adaptive (CAT) structure, at the same pace. A literal 100–150-item CAT sitting needs a training provider's bank and an adaptive engine.",
  fullMockSeconds: 10800,
  facts: CISSP_FACTS,
};

export const DATABRICKS_CONFIG: ExamConfig = {
  id: "databricks",
  name: "Databricks Data Engineer Professional",
  short: "Databricks",
  tagline: "Your road to certification",
  storageKey: "databricks-prep-v1",
  targetHours: 100,
  targetHoursLabel: "~100",
  mockBenchmark: 70,
  benchmarkName: "70% practice target",
  syllabusLabel: "Databricks exam guide (Oct 2026)",
  benchmarkNote:
    "Databricks does not publish a passing score — it is set statistically and can change when questions change. This app's 70% mock target is a practice yardstick only; it is not an official figure.",
  sections: DATABRICKS_SECTIONS,
  questions: DATABRICKS_QUESTIONS,
  flashcards: DATABRICKS_FLASHCARDS,
  bites: DATABRICKS_BITES,
  tbs: [],
  providers: DATABRICKS_PROVIDERS,
  providerNote: DATABRICKS_PROVIDER_NOTE,
  method: DATABRICKS_METHOD,
  methodIntro: DATABRICKS_METHOD_INTRO,
  sectionLabel: "Section",
  sectionsLabel: "sections",
  guideLabel: "Section guides",
  formulaLabel: "Rules & formulas",
  enrollLabel: "Registered for the exam",
  enrollAction: "Mark myself registered",
  footerNote:
    "Databricks Data Engineer Professional Prep — independent study aid, not affiliated with or endorsed by Databricks. Exam facts verified Nov 30, 2026 — confirm dates, fees, and rules at databricks.com before registering. Your progress is stored only in this browser (localStorage); nothing is sent anywhere.",
  sidebarBlurb:
    "60 questions · 2 hours · ~100 study hours. Facts verified Nov 30, 2026 — confirm against Databricks before registering.",
  journeyDestination: "certification",
  enrollSub: "Registered with Databricks — online proctored or at a test centre",
  examDaySub: "Booked online proctored or at a test centre — year-round scheduling",
  mockPaceLabel: "20 questions at exam pace (2 minutes each on the real exam)",
  endorsementLabel: "",
  endorsementSub: "",
  registerAction: "Register for the exam with Databricks.",
  hoursBlurb:
    "Databricks recommends about one year of hands-on experience; no official study-hours figure is published — ~100 hours is a rough planning estimate for a candidate with that experience.",
  notProductNote:
    "Not a Databricks product. This app is an independent study aid — verify exam dates, fees, and rules at databricks.com before registering.",
  guideSearchPlaceholder: "e.g. streaming, CDC, Liquid Clustering…",
  guideFootnote:
    "Section weights are from the official Databricks exam guide published Oct 9, 2026. The Databricks exam page lists the same content as 10 sections with slightly different weights; the objectives are the same. Question counts are the weight applied to 60 questions. Study hours are the weight applied to the ~100-hour planning estimate.",
  practiceSourceName: "Databricks",
  trainingFreeNote: "Databricks Academy publishes the exam guide and free self-paced courses",
  trainingTimeNote: "Aim for at least 1,000 practice questions in total — and build real pipelines in Databricks Free Edition, because the exam tests production experience.",
  trainingChoose: "instructor-led (Advanced Data Engineering with Databricks, US$1,500) or self-paced (Databricks Academy)",
  formulaPlaceholder: "e.g. SCD Type 2, watermark, Liquid Clustering…",
  guideAlertNote: "Databricks can change them — confirm every date and fee at databricks.com before you pay or book. Check the exam guide again two weeks before your exam date.",
  fullMockName: "Full simulation",
  fullMockDetail: "All 162 bank questions · 2 hours, timed — the real exam is 60 scored MCQs in 120 minutes",
  fullMockJourneyName: "Full-bank simulation — 162 questions in 2 hours",
  fullMockJourneyDetail: "Full question bank in one 2-hour sitting, as on exam day",
  fullMockNote:
    "A full-bank timed simulation: all 162 questions from this app's bank in one 2-hour sitting — 2.7× the real exam's 60 scored MCQs in the same 120 minutes, and it includes 45 free-text knowledge checks the real MCQ-only exam does not have. It rehearses stamina and coverage, not exam pace.",
  fullMockSeconds: 7200,
  facts: DATABRICKS_FACTS,
  resources: DATABRICKS_RESOURCES,
  extProviders: ["Udemy", "Whizlabs"],
};

export const EXAMS: Record<ExamId, ExamConfig> = {
  cfa: CFA_CONFIG,
  cpa: CPA_CONFIG,
  cism: CISM_CONFIG,
  cissp: CISSP_CONFIG,
  databricks: DATABRICKS_CONFIG,
};

export { TOPICS, EXAM_WINDOWS, FACTS, CPA_SECTIONS, CPA_FACTS, DISCIPLINES, CISM_SECTIONS, CISM_FACTS, CISSP_SECTIONS, CISSP_FACTS, DATABRICKS_SECTIONS, DATABRICKS_FACTS };
export type { Topic, ExamWindow, CpaSection, Discipline, Question, Flashcard, TbsTask, Bite, Provider, MethodPhase, SecurityFacts };
