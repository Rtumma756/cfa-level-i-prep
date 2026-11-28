// Training providers, study methods, and the science of remembering.
// Prices verified by web search Nov 28, 2026. Date-stamp: prices change —
// confirm at checkout. "Pass protection" is a free repeat with conditions;
// no provider offers a money-back guarantee.

export interface Provider {
  name: string;
  bestFor: string;
  price: string;
  questions: string;
  mocks: string;
  access: string;
}

export const CFA_PROVIDERS: Provider[] = [
  {
    name: "Kaplan Schweser",
    bestFor: "Most widely used — the default choice",
    price: "Basic $429 / Essential $799 / Premium $1,099 / Ultimate $1,499 per exam window",
    questions: "QBank 2,600+ questions",
    mocks: "Up to 6 mocks (varies by package)",
    access: "Per exam window; PassProtection (free repeat) on Essential and above",
  },
  {
    name: "UWorld CFA",
    bestFor: "Best explanations",
    price: "Core $399 / Advanced $699 / Elite $999",
    questions: "2,800+ questions",
    mocks: "2–5 mocks (varies by package)",
    access: "StudyPass on Elite keeps access until you pass",
  },
  {
    name: "AnalystPrep",
    bestFor: "Best value",
    price: "Practice $349 / Learn + Practice $499 / Unlimited $799 lifetime for all three levels",
    questions: "3,000+ questions",
    mocks: "5 mocks",
    access: "Unlimited package is lifetime access across all three levels",
  },
  {
    name: "Mark Meldrum",
    bestFor: "Best teaching",
    price: "Self-Study $440, up to $1,630 instructor-led",
    questions: "Video-led course with integrated question bank",
    mocks: "Included in packages",
    access: "Per exam window; instructor-led adds live classes",
  },
  {
    name: "CFA Institute",
    bestFor: "The official source — start here",
    price: "Curriculum and Learning Ecosystem included with registration; Practice Pack extra",
    questions: "Official practice questions and mock exams in the Learning Ecosystem",
    mocks: "Official mocks included; extra Practice Pack available",
    access: "Included with your exam registration",
  },
];

export const CFA_PROVIDER_NOTE =
  "Consolidation: Wiley CFA no longer exists — it was bought by UWorld in 2023, so do not buy Wiley CFA materials. No provider offers a money-back guarantee: 'pass protection' means a free repeat of the course if you fail, with conditions (usually you must complete a set share of the material and attempt the exam).";

export const CPA_PROVIDERS: Provider[] = [
  {
    name: "Becker",
    bestFor: "The firm standard — what the Big 4 issue",
    price: "Pro $2,499 on sale (list $3,845)",
    questions: "9,500+ MCQs and 450+ task-based simulations",
    mocks: "Simulated exams included",
    access: "Unlimited access; Newt AI assistant included",
  },
  {
    name: "UWorld CPA",
    bestFor: "Best explanations",
    price: "Premier $1,999 on sale (list $3,499); Elite-Unlimited $2,299",
    questions: "Large bank built from the Roger, Wiley and Surgent banks",
    mocks: "Simulated exams included",
    access: "Elite-Unlimited is unlimited access",
  },
  {
    name: "Gleim",
    bestFor: "Biggest question bank",
    price: "From $2,499",
    questions: "12,000+ MCQs and 1,200+ TBSs",
    mocks: "Simulated exams included",
    access: "Access until you pass (on most packages)",
  },
  {
    name: "Kesler CPA Review",
    bestFor: "Lowest one-time price",
    price: "Complete $997",
    questions: "Full MCQ and TBS bank included",
    mocks: "Simulated exams included",
    access: "Access until you pass",
  },
  {
    name: "NINJA CPA Review",
    bestFor: "Cheapest start — and a popular supplement",
    price: "$87/month ($67/month as a supplement)",
    questions: "Large MCQ and TBS bank",
    mocks: "Simulated exams included",
    access: "Monthly — cancel any time",
  },
];

export const CPA_PROVIDER_NOTE =
  "Consolidation: Surgent, Roger and Wiley CPA are now sold as UWorld CPA — one product, not three. Do not buy stale Wiley stock: 2023 editions still cover BEC, the section retired in the CPA Evolution change, and are missing the Discipline sections entirely. Always check the edition year and that BAR, ISC and TCP are covered.";

export interface MethodPhase {
  title: string;
  timing: string;
  points: string[];
}

export const CFA_METHOD: MethodPhase[] = [
  {
    title: "Phase 1 — Learn",
    timing: "Weeks 1–14",
    points: [
      "Study in exam-weight order, with Quantitative Methods and Financial Statement Analysis first — they are the foundation the other topics borrow from.",
      "Work through one topic at a time and capture each module in your own one-page cheat sheet, in your own words. Writing it is the learning.",
      "Answer practice questions the same day you learn a topic — do not save questions for later. Target 1,500–3,000 questions in total across the whole preparation.",
      "Keep Ethics as a running thread every week, not a topic for the last week — it is the single biggest topic and the one most candidates underprepare.",
    ],
  },
  {
    title: "Phase 2 — Practise",
    timing: "Weeks 15–18",
    points: [
      "Daily mixed question sets across all topics, timed at the real 90-second pace.",
      "Keep a mistake log: every wrong answer gets one line — what the question tested, why you missed it, and the rule you will remember next time. Review the log weekly.",
      "Drill your weakest topics with the topic drills in this app until each one passes the 60% bar.",
      "Revisit your cheat sheets — if you cannot explain a page from memory, you have not learned it yet.",
    ],
  },
  {
    title: "Phase 3 — Mocks",
    timing: "Weeks 19–23",
    points: [
      "At least 2–3 full timed mocks in exam conditions: quiet room, no notes, both sessions back to back with the real break in between.",
      "After each mock, spend as long reviewing it as you spent taking it. The review is where the score improves.",
      "Aim for 70% or above on a mock before exam day — that is the prep-provider benchmark, not an official CFA Institute figure.",
      "Complete the mandatory Practical Skills Module (10–20 hours). Your result is voided if it is not done before results are released — do not leave it to the final week.",
    ],
  },
  {
    title: "Final week",
    timing: "The last 7 days",
    points: [
      "Formulas, Ethics, and your mistake log — nothing new. New material in the final week is the most common regret.",
      "Light question sets to stay sharp, not marathon sessions. Sleep properly the night before.",
      "Know your Prometric centre location and route the day before. Pack your approved calculator and the ID that matches your registration exactly.",
    ],
  },
];

export const CFA_METHOD_INTRO =
  "About 300 hours over 5–6 months — roughly 12 hours a week — is the CFA Institute recommendation. The candidates who pass are rarely the ones who study the most hours; they are the ones who study in the right order, practise the same day they learn, and take timed mocks before exam day.";

export const CPA_METHOD: MethodPhase[] = [
  {
    title: "Phase 1 — Learn one section at a time",
    timing: "Per section, in your chosen order",
    points: [
      "Take FAR first if you have no strong reason otherwise — it is the largest section, it starts your 30-month credit clock on your strongest footing, and BAR builds directly on it.",
      "Take each Discipline after the Core section it builds on: BAR after FAR, ISC after AUD, TCP after REG.",
      "Use an adaptive study engine if your course has one — Becker SmartPath and Surgent ReadySCORE both target your weak areas instead of making you re-study what you already know.",
      "Capture each module in your own cheat sheet, in your own words, and answer practice questions the same day you learn a topic.",
    ],
  },
  {
    title: "Phase 2 — Practise, with simulations",
    timing: "The last 2–3 weeks of each section",
    points: [
      "Task-based simulations are 50% of your score (40% in ISC) — TBS practice is not optional. Work through the simulation tasks in this app, then do full TBS sets from your review course.",
      "Daily mixed question sets across the section, plus the TBS tasks. Keep a mistake log: one line per wrong answer — what was tested, why you missed it, the rule to remember.",
      "Drill your weakest blueprint areas with the section drills in this app until each one passes the 60% bar.",
    ],
  },
  {
    title: "Phase 3 — Mock and sit",
    timing: "The final week of each section",
    points: [
      "Take at least one full 4-hour simulated exam per section, in exam conditions — quiet room, no notes, the real 5-testlet structure.",
      "Review the mock for as long as you spent taking it. The review is where the score improves.",
      "Book the next section promptly — momentum matters, and the 30-month credit clock is running from your first pass.",
      "Mind the Discipline windows: BAR, ISC and TCP are only offered in the first month of each quarter (January, April, July, October).",
    ],
  },
  {
    title: "After the last section",
    timing: "Licence",
    points: [
      "Complete the ethics exam your state requires — many states require one, and it is separate from the CPA exam itself.",
      "Document your experience: most states require 1–2 years of supervised accounting experience. Check your state board's exact rules.",
      "Apply for the licence through your state board — passing the exam is not the same as being licensed.",
    ],
  },
];

export const CPA_METHOD_INTRO =
  "Prep-provider estimates run about 350–450 hours in total: FAR 120–150, AUD 100–120, REG 100–120, and your Discipline 80–100. The candidates who pass fastest treat the 30-month credit clock as the real deadline and keep momentum between sections — a long break between sections is the most common way the clock runs out.";

export interface SciencePoint {
  title: string;
  text: string;
  source: string;
}

export const MEMORY_SCIENCE: SciencePoint[] = [
  {
    title: "Forgetting is fast — unless you review",
    text: "Ebbinghaus's forgetting curve shows that without review, about 42% of new material is forgotten after 20 minutes, and only about a third is left after a day. Reviewing at 1 day, 3 days, 7 days and 14 days flattens the curve — each review makes the memory last longer.",
    source: "Ebbinghaus forgetting curve (1885, replicated many times since)",
  },
  {
    title: "Testing yourself beats re-reading",
    text: "Trying to recall an answer from memory — even when you get it wrong — strengthens the memory far more than reading the same page again. In Roediger & Karpicke's study, students who tested themselves recalled 61% after a week, against 40% for students who restudied. A 2014 meta-analysis put the testing effect at g = 0.50 — a solid, medium-to-large effect.",
    source: "Roediger & Karpicke (2006); Rowland (2014) meta-analysis",
  },
  {
    title: "Short, spaced sessions beat marathons",
    text: "Studying in short chunks with gaps between them works better than one long session: spaced, chunked modules completed training in 28% less time while scoring 20% higher. Microlearning studies report retention gains of 25–60% over traditional methods — and completion around 80%, against 15–20% for long courses.",
    source: "Spaced-learning and microlearning research, as summarised by training providers",
  },
  {
    title: "One concept at a time",
    text: "A 5–10 minute lesson on a single concept fits in working memory; a 60-minute lecture on five concepts does not. That is why this app breaks every topic into bites — one idea, then a recall check, then five drill questions, then a review.",
    source: "Cognitive load theory — working memory holds a few items at a time",
  },
];

export const FEATURE_MAP: { feature: string; principle: string }[] = [
  { feature: "Bite-size lessons (5–10 minutes)", principle: "Microlearning + cognitive load — one concept fits in working memory." },
  { feature: "Flashcards with Again / Hard / Good / Easy", principle: "Spaced repetition — reviews at 1, 3, 7 and 14 days flatten the forgetting curve." },
  { feature: "Practice questions with instant explanations", principle: "The testing effect — retrieving an answer strengthens the memory more than re-reading." },
  { feature: "Topic drills → mixed sets → timed mocks → full mock", principle: "Progressive difficulty and interleaving — mixing topics forces you to choose the method, not just repeat it." },
  { feature: "Mistake log and weak-area drills", principle: "Deliberate practice — time goes to the weakest areas, where it moves the score most." },
  { feature: "Daily 5-minute quiz and streak", principle: "Habit and retrieval — a short daily recall beats a weekly cram session." },
  { feature: "Readiness score and journey roadmap", principle: "Visible progress — seeing how far you have come keeps the habit going." },
];
