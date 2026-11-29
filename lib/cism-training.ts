// CISM training providers and study method.
// Prices verified by web search Nov 28, 2026. Date-stamp: prices change —
// confirm at checkout. "Pass guarantee" is a free repeat with conditions;
// no provider offers a money-back guarantee.

import type { Provider, MethodPhase } from "./training";

export const CISM_PROVIDERS: Provider[] = [
  {
    name: "ISACA Official (Online Review Course + QAE)",
    bestFor: "The official source — the closest to the real exam",
    price: "Online Review Course US$895 member / US$1,055 non-member; QAE Database US$299 member / US$399 non-member; combo ~US$1,194 member / US$1,454 non-member",
    questions: "QAE Database ~1,000 questions",
    mocks: "Practice exams in the Online Review Course",
    access: "6 months — ISACA cut QAE and Online Review Course access to 6 months from April 16, 2026",
  },
  {
    name: "ISACA CISM Review Manual",
    bestFor: "The official reference book — the source the exam is built from",
    price: "US$145 member",
    questions: "The manual itself, not a question bank",
    mocks: "No mocks — pair it with the QAE Database",
    access: "Print or digital, yours to keep",
  },
  {
    name: "Cybrary CISM Path",
    bestFor: "Best budget start, with a free tier",
    price: "US$59–$99/month",
    questions: "~600 questions, plus a free tier",
    mocks: "Practice tests included",
    access: "Monthly subscription — cancel any time",
  },
  {
    name: "Wiley CISMexcel",
    bestFor: "Structured self-study with a large question bank",
    price: "US$699–$895",
    questions: "~1,200 questions",
    mocks: "Practice exams included",
    access: "Per exam window; check the package terms at checkout",
  },
  {
    name: "Surgent CISM Review",
    bestFor: "Adaptive learning with a pass guarantee (with terms)",
    price: "US$799–$1,099",
    questions: "~1,400 questions",
    mocks: "Practice exams included",
    access: "Pass guarantee with terms — a free repeat, not a money-back guarantee",
  },
  {
    name: "Thor Pedersen Udemy",
    bestFor: "Cheapest way to learn one domain at a time",
    price: "~US$11–$14 per course on sale (list US$199.99)",
    questions: "Per-domain video courses with practice questions",
    mocks: "Practice questions per domain",
    access: "Lifetime access to the purchased course; rated 4.7/5",
  },
  {
    name: "QA (4-day classroom)",
    bestFor: "Official ISACA-aligned classroom training, exam included",
    price: "From US$2,835",
    questions: "Classroom course with practice material",
    mocks: "Practice exams in class",
    access: "4-day classroom course; exam included in the price",
  },
];

export const CISM_PROVIDER_NOTE =
  "ISACA cut access to the QAE Database and the Online Review Course to 6 months from April 16, 2026 — buy them only when you are ready to study, or the access may expire before exam day. No provider offers a money-back guarantee: a 'pass guarantee' means a free repeat of the course if you fail, with conditions (usually you must complete a set share of the material and attempt the exam). Prices change — confirm at checkout.";

export const CISM_METHOD: MethodPhase[] = [
  {
    title: "Phase 1 — Learn",
    timing: "Weeks 1–8",
    points: [
      "Study in exam-weight order — and start with the two biggest domains: Information Security Program (33%) and Incident Management (29%) together make up 62% of the exam, so they come first, not last.",
      "Then work through Information Security Risk Management (20%) and Information Security Governance (18%). Governance is the smallest domain but it sets the manager mindset the whole exam rewards — read it early even if you study it last.",
      "Think like a manager, not an engineer, from day one: for every control or scenario, ask who decides, who owns the risk, and what the business outcome is. The technically strongest answer is usually the trap.",
      "Capture each domain in your own one-page cheat sheet, in your own words. Writing it is the learning — and answer practice questions the same day you learn a topic, not later.",
    ],
  },
  {
    title: "Phase 2 — Practise",
    timing: "Weeks 9–10",
    points: [
      "Daily mixed question sets across all four domains, timed at the real 90-second pace — 150 questions in 4 hours leaves no room for slow reading.",
      "Keep a mistake log: every wrong answer gets one line — what the question tested, why you missed it, and the rule you will remember next time. Review the log weekly, and look for patterns: most CISM misses are manager-mindset errors, not knowledge gaps.",
      "Drill your weakest domain with the topic drills in this app until each one passes the 60% bar — and re-read the two biggest domains (Program and Incident) rather than the ones you already know.",
      "Revisit your cheat sheets — if you cannot explain a page from memory, you have not learned it yet.",
    ],
  },
  {
    title: "Phase 3 — Mocks",
    timing: "Weeks 11–12",
    points: [
      "At least 2 full timed mocks in exam conditions: quiet room, no notes, 150 questions in 4 hours, practising the linear format — flag hard questions and come back to them instead of burning time.",
      "After each mock, spend as long reviewing it as you spent taking it. The review is where the score improves — and the mistake log is where the review starts.",
      "Aim for roughly 65–70% or above on a mock before exam day — that is the prep-provider estimate of the passing level, not an official ISACA figure. ISACA does not publish a fixed percentage.",
      "Practise the decision habits, not just the facts: who owns the risk, what comes next in the incident lifecycle, which treatment fits — those are the questions mocks keep asking.",
    ],
  },
  {
    title: "Final week",
    timing: "The last 7 days",
    points: [
      "The four treatments, the incident lifecycle, ALE = SLE × ARO, and your mistake log — nothing new. New material in the final week is the most common regret.",
      "Light question sets to stay sharp, not marathon sessions. Sleep properly the night before — a 4-hour exam punishes a tired brain.",
      "Know your PSI test centre location and route the day before, or test your remote-proctoring setup in advance. Bring the ID that matches your registration exactly.",
    ],
  },
];

export const CISM_METHOD_INTRO =
  "About 120 hours over 12 weeks — roughly 10 hours a week — is the prep-provider guidance for the CISM. The candidates who pass are rarely the ones who study the most hours; they are the ones who study the two biggest domains first, practise the same day they learn, think like a manager rather than an engineer, and take timed mocks before exam day.";
