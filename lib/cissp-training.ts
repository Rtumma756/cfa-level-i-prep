// CISSP training providers and study method.
// Prices verified by web search Nov 28, 2026. Date-stamp: prices change —
// confirm at checkout. No provider offers a money-back guarantee.

import type { Provider, MethodPhase } from "./training";

export const CISSP_PROVIDERS: Provider[] = [
  {
    name: "Sybex Official Study Guide",
    bestFor: "The default textbook — the official (ISC2) study guide",
    price: "US$45–$60 (book)",
    questions: "Practice questions included with the book and online test bank",
    mocks: "Practice exams included in the online test bank",
    access: "Book is yours to keep; online test bank access varies by edition",
  },
  {
    name: "Thor Pedersen (Udemy)",
    bestFor: "Best-value video course — the most popular Udemy CISSP bundle",
    price: "US$15–$50 on sale",
    questions: "Practice questions included in the bundle",
    mocks: "Practice tests included",
    access: "Lifetime access; 60+ hours of video",
  },
  {
    name: "Pluralsight",
    bestFor: "Structured video path with hands-on labs",
    price: "US$29/month Personal / US$45/month Skills",
    questions: "Practice questions and skill assessments included",
    mocks: "Practice exams included in the CISSP path",
    access: "Monthly subscription; 31–40 hours of video plus labs",
  },
  {
    name: "LinkedIn Learning (Mike Chapple)",
    bestFor: "Well-taught video course from a known CISSP author",
    price: "US$29.99/month, or free with LinkedIn Premium",
    questions: "Chapter quizzes included",
    mocks: "Practice exams included",
    access: "Monthly subscription; about 40 hours of video",
  },
  {
    name: "Cybrary",
    bestFor: "Free start, with labs if you upgrade",
    price: "Free tier; US$59/month Insider Pro",
    questions: "Practice questions included",
    mocks: "Practice exams included on Insider Pro",
    access: "Monthly subscription; about 50 hours of video plus labs on Pro",
  },
  {
    name: "Boson ExSim-Max",
    bestFor: "Best practice-test engine — closest to the real exam feel",
    price: "US$99–$129",
    questions: "Full practice-test question bank",
    mocks: "Simulated exams with detailed explanations",
    access: "One-time purchase for the exam version you buy",
  },
  {
    name: "ISC2 Official Self-Paced Training",
    bestFor: "The official course — adaptive, from the exam body itself",
    price: "US$925–$3,495",
    questions: "Adaptive practice questions included",
    mocks: "Practice exams included",
    access: "Self-paced online; adaptive learning engine",
  },
  {
    name: "Destination Certification Bootcamp",
    bestFor: "Structured 5-day bootcamp with a popular YouTube teacher",
    price: "US$1,495–$2,995 (5-day online US$2,697)",
    questions: "Practice questions included",
    mocks: "Practice exams included",
    access: "5-day live online bootcamp with course materials",
  },
  {
    name: "SANS / Training Camp Bootcamps",
    bestFor: "Intensive instructor-led bootcamps — the expensive end",
    price: "US$3,200–$7,000+",
    questions: "Practice questions included",
    mocks: "Practice exams included",
    access: "Live instructor-led, usually 5–6 days, with course materials",
  },
  {
    name: "VoraPrep",
    bestFor: "CAT simulator — practice the adaptive format itself",
    price: "US$25/month or US$199/year",
    questions: "2,214+ questions",
    mocks: "CAT simulator included — the closest practice to the real adaptive exam",
    access: "Monthly or annual subscription",
  },
  {
    name: "LearnZapp (Official Exam-Prep App)",
    bestFor: "On-the-go drilling — the official ISC2 prep app",
    price: "US$99.99/year",
    questions: "2,253 questions",
    mocks: "Practice exams included; 1,423 flashcards",
    access: "Annual subscription; mobile app",
  },
  {
    name: "Destination Certification YouTube",
    bestFor: "Free domain walkthroughs — the best free starting point",
    price: "Free",
    questions: "No question bank — video teaching only",
    mocks: "No mocks — pair with a question bank",
    access: "Free on YouTube; Rob Witcher domain walkthroughs",
  },
];

export const CISSP_PROVIDER_NOTE =
  "A free official ISC2 practice test exists — take it before you buy anything, to see where you stand. Bootcamps are the expensive end of the market (US$3,200–$7,000+) and are only worth it if your employer pays or you need the structure of a fixed schedule and a live instructor to keep you on track. No provider offers a money-back guarantee.";

export const CISSP_METHOD: MethodPhase[] = [
  {
    title: "Phase 1 — Learn",
    timing: "Weeks 1–8",
    points: [
      "Study in exam-weight order, with Security and Risk Management first — it is the biggest domain at 16% and the one that sets the tone for the whole exam. Then work through the three 13% domains (Architecture, Network Security, IAM), then Assessment and Operations, then Asset Security and Software Development Security.",
      "Use one main source (the Sybex Official Study Guide or a video course) and one question bank — do not collect five courses. Capture each domain in your own one-page cheat sheet, in your own words. Writing it is the learning.",
      "Answer practice questions the same day you learn a domain — do not save questions for later. The CAT format rewards understanding over memorisation, so practise explaining each answer, not just picking it.",
      "Remember the exam is adaptive with no back-navigation: practise answering carefully the first time, because on exam day there is no going back to a question once your answer is final.",
    ],
  },
  {
    title: "Phase 2 — Practise",
    timing: "Weeks 9–10",
    points: [
      "Daily mixed question sets across all eight domains, with CAT-style discipline: read the whole scenario, commit to an answer, and move on — no going back, exactly like the real exam.",
      "Keep a mistake log: every wrong answer gets one line — what the domain was, why you missed it, and the rule you will remember next time. Review the log weekly.",
      "Drill your weakest domains with the domain drills in this app until each one passes the 60% bar. The CAT will find your weak domains fast — fix them before exam day.",
      "Revisit your cheat sheets — if you cannot explain a page from memory, you have not learned it yet. Pay special attention to the model pairs the exam loves: Bell-LaPadula vs Biba, SAML vs OAuth, RTO vs RPO.",
    ],
  },
  {
    title: "Phase 3 — Mocks",
    timing: "Weeks 11–12",
    points: [
      "Take at least 2 full timed simulations in exam conditions: quiet room, no notes, up to 3 hours, no back-navigation — the same discipline the CAT enforces.",
      "Use a CAT simulator if you have access to one (for example, VoraPrep) — it is the closest practice to the real adaptive exam, where the questions get harder as you answer correctly and the test can end before 150 questions.",
      "After each mock, spend as long reviewing it as you spent taking it. The review is where the score improves — log every miss in your mistake log and re-drill the domain.",
      "Aim for a comfortable pass margin on a mock before exam day. Remember the pass mark is 700 out of 1,000 scaled — not a percentage — and the 25 unscored pretest questions do not count, so a strange question is not a reason to panic.",
    ],
  },
  {
    title: "Final week",
    timing: "The last 7 days",
    points: [
      "Your mistake log, your cheat sheets, and the domain summaries — nothing new. New material in the final week is the most common regret.",
      "Light question sets to stay sharp, not marathon sessions. Practise the CAT discipline one last time: read carefully, commit, move on.",
      "Know your Pearson VUE test centre location and route the day before. Pack the ID that matches your registration exactly, and arrive early.",
      "Check the outline date: this track follows the current outline effective Apr 15, 2024. If your exam is booked for after Apr 15, 2027, the new outline applies — Domain 1 is renamed, the weights change, and new topics (AI ethics and threats, post-quantum cryptography, Zero Trust, SBOM, CNAPP) appear.",
    ],
  },
];

export const CISSP_METHOD_INTRO =
  "About 120 hours over 12 weeks — roughly 10 hours a week — is the provider guidance, and 3–4 months of self-study is typical. The candidates who pass are rarely the ones who study the most hours; they are the ones who study in weight order, practise the same day they learn, and take timed, no-going-back mocks before exam day.";
