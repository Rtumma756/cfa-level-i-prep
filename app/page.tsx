// Exam Prep — hero / landing page (front door at the root URL).
//
// W6 landing pattern (~/workspace/design-templates/TEMPLATES.md):
// sticky nav → hero (headline + one-line value + dual CTA) → proof
// (numbers) → how it works in 3 steps → feature cards → minimal
// footer. Short crisp words, visuals over paragraphs, mobile-fit at
// 390px, animated entrance (disabled for reduced motion).
//
// The app itself lives at /app (app/app/page.tsx, moved verbatim) —
// every CTA here is a plain link to /app. This page changes no app
// screen, data, seed, or entry flow.
//
// Every figure on this page is computed from the same sources the app
// uses (the EXAMS configs + lib/paths), never hard-coded showcase
// numbers — so the hero and the app can never disagree.
import Link from "next/link";
import { EXAMS, type ExamId } from "@/lib/exams";
import { buildModules } from "@/lib/paths";

const TRACKS = (Object.keys(EXAMS) as ExamId[]).map((id) => EXAMS[id]);
const TOTAL_QUESTIONS = TRACKS.reduce((sum, cfg) => sum + cfg.questions.length, 0);
const TOTAL_MODULES = TRACKS.reduce(
  (sum, cfg) => sum + buildModules(cfg.sections, cfg.bites, {}).length,
  0
);
const TOTAL_LESSONS = TRACKS.reduce((sum, cfg) => sum + cfg.bites.length, 0);


const ICON_PATHS: Record<string, string> = {
  pen: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-14v6l4 2",
  target: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-4a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0-4a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  repeat: "m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3",
  notebook: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15Zm0 0A2.5 2.5 0 0 0 6.5 22H20v-5",
  layers: "m12 2 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 17l9 5 9-5",
  check: "M20 6 9 17l-5-5",
};
function Icon({ name }: { name: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON_PATHS[name]} /></svg>
  );
}
const SAMPLE_QUESTION = EXAMS.cfa.questions[0];

const STEPS = [
  {
    n: "1",
    title: "Choose your path",
    text: "Pick your exam. Your path is the syllabus itself — modules and bite-size lessons in bank order.",
  },
  {
    n: "2",
    title: "Learn",
    text: "Short lessons with a worked example. Mark it complete and spaced review is scheduled for you.",
  },
  {
    n: "3",
    title: "Practice & track",
    text: "Drill the bank, take timed mocks, and watch mastery and readiness move.",
  },
];

const FEATURES = [
  {
    icon: "pen",
    title: "Original questions",
    text: "Written to the official syllabi — with hints that never leak the answer.",
  },
  {
    icon: "clock",
    title: "Timed mocks, real pace",
    text: "Exam conditions, honestly labelled: CFA at 90 seconds a question, two sessions, no going back.",
  },
  {
    icon: "target",
    title: "Concept mastery",
    text: "See which concepts you have actually mastered — and what to study next.",
  },
  {
    icon: "repeat",
    title: "Spaced repetition",
    text: "Re-tests at 1, 3 and 7 days. Mastery holds only if the re-test passes.",
  },
  {
    icon: "notebook",
    title: "Mistake notebook",
    text: "Every miss, the right answer, and why — grouped by topic.",
  },
  {
    icon: "layers",
    title: "Flashcards & readiness",
    text: "Spaced flashcards and a readiness score against the 70% prep benchmark.",
  },
];

export default function LandingPage() {
  return (
    <div className="landing">
      {/* Sticky nav — logo, links, one CTA (W6). */}
      <header className="landing-nav sticky-top">
        <div className="container d-flex align-items-center justify-content-between py-2">
          <Link href="/" className="landing-logo text-decoration-none">
            <span className="landing-logo-mark" aria-hidden="true"><Icon name="check" /></span> Exam Prep <span className="beta-pill">Beta</span>
          </Link>
          <nav className="d-none d-md-flex align-items-center gap-4" aria-label="Page">
            <a href="#how" className="landing-nav-link">How it works</a>
            <a href="#features" className="landing-nav-link">Features</a>
            <a href="#exams" className="landing-nav-link">Exams</a>
          </nav>
          <Link href="/app" className="btn btn-primary btn-sm landing-cta">
            Launch app
          </Link>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {/* Hero — cinematic gradient, copy left, real product UI right. */}
        <section className="landing-hero">
          <div className="container py-5">
            <div className="row align-items-center g-4 g-lg-5">
              <div className="col-12 col-lg-6 text-center text-lg-start">
                <p className="landing-eyebrow landing-enter">Beta · Free exam prep · No account · No paywall</p>
                <h1 className="landing-title landing-enter" style={{ animationDelay: "80ms" }}>
                  Study smarter. Pass sooner.
                </h1>
                <p className="landing-value landing-enter" style={{ animationDelay: "160ms" }}>
                  Exam prep for CFA Level I, US CPA, CISM, CISSP and Databricks — practice
                  questions, timed mocks, and a plan that points at your weakest topic.
                </p>
                <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center justify-content-lg-start landing-enter" style={{ animationDelay: "240ms" }}>
                  <Link href="/app" className="btn btn-light btn-lg landing-cta-hero">Launch app</Link>
                  <a href="#how" className="btn btn-outline-light btn-lg">See how it works</a>
                </div>
                <p className="landing-hero-note landing-enter" style={{ animationDelay: "320ms" }}>
                  Free — no sign-up. Your progress stays in your browser.
                </p>
              </div>
              <div className="col-12 col-lg-6 landing-enter" style={{ animationDelay: "200ms" }}>
                <div className="hero-product" aria-label="Preview of the Exam Prep app">
                  <div className="hero-product-bar"><span /><span /><span /><strong>Exam Prep</strong><span className="beta-pill">Beta</span></div>
                  <div className="hero-product-grid">
                    {TRACKS.map((cfg) => (
                      <div key={cfg.id} className="hero-track">
                        <strong>{cfg.name}</strong>
                        <span>{cfg.questions.length} questions</span>
                      </div>
                    ))}
                    <div className="hero-track hero-track-total">
                      <strong>{TOTAL_QUESTIONS} questions</strong>
                      <span>{TOTAL_MODULES} modules · {TOTAL_LESSONS} lessons</span>
                    </div>
                  </div>
                  <div className="hero-question">
                    <span className="hero-question-label">Sample question · CFA Level I</span>
                    <p>{SAMPLE_QUESTION.question}</p>
                    <span className="hero-question-hint">Hints never leak the answer.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Proof — numbers computed from the bank (never hard-coded). */}
        <section className="container py-4" aria-label="At a glance">
          <div className="row g-3 text-center landing-enter">
            <div className="col-6 col-md-3">
              <div className="card h-100 py-3">
                <div className="landing-stat">{TRACKS.length}</div>
                <div className="text-muted small">exam tracks</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card h-100 py-3">
                <div className="landing-stat">{TOTAL_QUESTIONS}</div>
                <div className="text-muted small">original practice questions</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card h-100 py-3">
                <div className="landing-stat">{TOTAL_MODULES}</div>
                <div className="text-muted small">study modules</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card h-100 py-3">
                <div className="landing-stat">{TOTAL_LESSONS}</div>
                <div className="text-muted small">bite-size lessons</div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works — 3 steps (the training-path flow). */}
        <section id="how" className="container py-4">
          <h2 className="text-center mb-1">How it works</h2>
          <p className="text-center text-muted mb-4">Three steps, every study session.</p>
          <div className="row g-3">
            {STEPS.map((s) => (
              <div key={s.n} className="col-12 col-md-4">
                <div className="card h-100 p-3 text-center">
                  <div className="landing-step-n mx-auto" aria-hidden="true">{s.n}</div>
                  <h3 className="h5 mt-2 mb-1">{s.title}</h3>
                  <p className="text-muted mb-0">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features — short cards, visuals over paragraphs. */}
        <section id="features" className="container py-4">
          <h2 className="text-center mb-1">What you get</h2>
          <p className="text-center text-muted mb-4">Everything in the app, free.</p>
          <div className="row g-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="col-12 col-sm-6 col-lg-4">
                <div className="card h-100 p-3">
                  <div className="landing-feature-icon" aria-hidden="true"><Icon name={f.icon} /></div>
                  <h3 className="h6 mt-2 mb-1">{f.title}</h3>
                  <p className="text-muted mb-0">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Exams — one card per track, question count computed from the bank. */}
        <section id="exams" className="container py-4">
          <h2 className="text-center mb-1">Five exams, one app</h2>
          <p className="text-center text-muted mb-4">Pick a track and start where you left off.</p>
          <div className="row g-3">
            {TRACKS.map((cfg) => (
              <div key={cfg.id} className="col-12 col-sm-6 col-lg-4">
                <div className="card h-100 p-3">
                  <h3 className="h6 mb-1">{cfg.name}</h3>
                  <p className="text-muted small mb-2">{cfg.tagline}</p>
                  <p className="mb-0">
                    <strong>{cfg.questions.length}</strong>{" "}
                    <span className="text-muted">practice questions</span>
                  </p>
                </div>
              </div>
            ))}
            <div className="col-12 col-sm-6 col-lg-4">
              <div className="card h-100 p-3 landing-free-card">
                <h3 className="h6 mb-1">Free, always</h3>
                <p className="text-muted mb-0">
                  No account, no paywall, no billing. Every track, every question, every
                  mock — free.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA. */}
        <section className="container py-5 text-center">
          <div className="hero p-4 p-md-5">
            <h2 className="mb-2">Ready when you are.</h2>
            <p className="mb-3">Open the app and start with your weakest topic.</p>
            <Link href="/app" className="btn btn-light btn-lg landing-cta-hero">
              Launch app — it&apos;s free
            </Link>
          </div>
        </section>
      </main>

      {/* Minimal footer + honest labelling (QUALITY-BAR standing rule 7). */}
      <footer className="border-top py-4">
        <div className="container text-center text-muted small">
          <p className="mb-1">
            <strong>Exam Prep</strong> — CFA Level I · US CPA · CISM · CISSP · Databricks
          </p>
          <p className="mb-0">
            Exam facts verified Nov 28, 2026 — confirm with CFA Institute, AICPA / NASBA,
            ISACA, ISC2 and Databricks before registering. The 70% mock target is
            prep-provider guidance, not an official figure.
          </p>
        </div>
      </footer>
    </div>
  );
}
