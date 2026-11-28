"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TOPICS, EXAM_WINDOWS, FACTS } from "@/lib/data";
import { QUESTIONS, FLASHCARDS } from "@/lib/questions";

type View =
  | "journey"
  | "plan"
  | "topics"
  | "practice"
  | "flashcards"
  | "readiness"
  | "guide"
  | "formulas";

interface MockResult {
  date: string;
  score: number;
  total: number;
  pct: number;
}

interface FlashState {
  grade: string;
  due: number;
  reviews: number;
}

interface AppState {
  enrolled: boolean;
  examWindowId: string;
  hoursPerWeek: number;
  planSet: boolean;
  topicsDone: Record<string, string>;
  hoursLogged: number;
  practice: Record<string, boolean>;
  practiceAnswered: number;
  mockResults: MockResult[];
  flash: Record<string, FlashState>;
  planWeeksDone: Record<string, boolean>;
}

const STORAGE_KEY = "cfa-prep-v1";
const TARGET_HOURS = 300;
const MOCK_BENCHMARK = 70; // prep-provider guidance, NOT an official CFA Institute figure

const DEFAULT_STATE: AppState = {
  enrolled: false,
  examWindowId: "may2027",
  hoursPerWeek: 12,
  planSet: false,
  topicsDone: {},
  hoursLogged: 0,
  practice: {},
  practiceAnswered: 0,
  mockResults: [],
  flash: {},
  planWeeksDone: {},
};

const NAV: { id: View; label: string; icon: string }[] = [
  { id: "journey", label: "Journey roadmap", icon: "◉" },
  { id: "plan", label: "Study plan", icon: "▦" },
  { id: "topics", label: "Topic guides", icon: "▤" },
  { id: "practice", label: "Practice & mock", icon: "✎" },
  { id: "flashcards", label: "Flashcards", icon: "▣" },
  { id: "readiness", label: "Readiness", icon: "◎" },
  { id: "guide", label: "Exam guide", icon: "ℹ" },
  { id: "formulas", label: "Formula sheet", icon: "ƒ" },
];

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
}

function daysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.ceil((target.getTime() - now.getTime()) / 86400000);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Home() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("journey");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);
  const toastId = useRef(0);

  // Topic guide state
  const [topicFilter, setTopicFilter] = useState("");
  const [topicSort, setTopicSort] = useState<"weight" | "name" | "questions">("weight");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [formulaFilter, setFormulaFilter] = useState("");

  // Practice state
  const [practiceTopic, setPracticeTopic] = useState("all");
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [mockQs, setMockQs] = useState<typeof QUESTIONS | null>(null);
  const [mockAnswers, setMockAnswers] = useState<Record<number, number>>({});
  const [mockSeconds, setMockSeconds] = useState(0);
  const [mockDone, setMockDone] = useState<MockResult | null>(null);
  const [mockReview, setMockReview] = useState(false);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [flashTopic, setFlashTopic] = useState("all");

  // Hours log input
  const [hoursInput, setHoursInput] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...DEFAULT_STATE, ...JSON.parse(raw) });
      const t = localStorage.getItem("cfa-theme");
      if (t === "dark" || t === "light") setTheme(t);
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");
    } catch {
      /* fresh start */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable */
    }
  }, [state, loaded]);

  function update(patch: Partial<AppState>) {
    setState((s) => ({ ...s, ...patch }));
  }

  function toast(msg: string) {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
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

  // ---- derived progress ----
  const topicsDoneCount = Object.keys(state.topicsDone).length;
  const coverage = topicsDoneCount / TOPICS.length;
  const hoursFrac = Math.min(state.hoursLogged / TARGET_HOURS, 1);
  const practiceCorrect = Object.values(state.practice).filter(Boolean).length;
  const practiceTotal = Object.keys(state.practice).length;
  const practiceAcc = practiceTotal > 0 ? practiceCorrect / practiceTotal : 0;
  const bestMock = state.mockResults.length
    ? Math.max(...state.mockResults.map((m) => m.pct))
    : 0;

  const readiness = Math.round(
    coverage * 40 + hoursFrac * 25 + practiceAcc * 20 + Math.min(bestMock / MOCK_BENCHMARK, 1) * 15
  );

  const verdict =
    readiness >= 80
      ? { label: "Ready", cls: "success", text: "Your preparation is in strong shape. Keep the mocks coming and polish the weak spots — you are ready to book with confidence." }
      : readiness >= 60
        ? { label: "Nearly ready", cls: "primary", text: "You are close. A few focused weeks on your weakest topics and one more mock should get you over the line." }
        : readiness >= 40
          ? { label: "Getting there", cls: "warning", text: "Real progress — now build the habit. Finish the remaining topics, keep logging hours, and take your first mock." }
          : { label: "Not yet ready", cls: "danger", text: "You are at the start of the road, and that is fine — every candidate starts here. Set your plan, pick your window, and finish your first topic this week." };

  const examWindow = EXAM_WINDOWS.find((w) => w.id === state.examWindowId) ?? EXAM_WINDOWS[1];
  const daysToExam = daysUntil(examWindow.examStart);

  const perTopicAcc = useMemo(() => {
    const out: Record<string, { correct: number; total: number }> = {};
    for (const q of QUESTIONS) {
      const v = state.practice[String(q.id)];
      if (v === undefined) continue;
      out[q.topic] = out[q.topic] ?? { correct: 0, total: 0 };
      out[q.topic].total += 1;
      if (v) out[q.topic].correct += 1;
    }
    return out;
  }, [state.practice]);

  function topicReadiness(tid: string): number {
    const done = state.topicsDone[tid] ? 50 : 0;
    const acc = perTopicAcc[tid];
    const accPts = acc && acc.total > 0 ? Math.round((acc.correct / acc.total) * 50) : 0;
    return done + accPts;
  }

  const weakestTopics = useMemo(() => {
    return [...TOPICS]
      .map((t) => ({ t, r: topicReadiness(t.id) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.topicsDone, state.practice]);

  // ---- journey milestones ----
  interface Milestone {
    label: string;
    sub: string;
    done: boolean;
    date?: string;
    locked: boolean;
  }
  const milestones: Milestone[] = useMemo(() => {
    const list: Milestone[] = [
      { label: "Enrolled for the exam", sub: "Registered with CFA Institute for your window", done: state.enrolled, locked: false },
      { label: "Study plan set", sub: "Window picked and weekly hours chosen", done: state.planSet, locked: false },
    ];
    for (const t of TOPICS) {
      list.push({
        label: `Complete ${t.short}`,
        sub: `${t.weight} of the exam · ${t.hours}`,
        done: !!state.topicsDone[t.id],
        date: state.topicsDone[t.id],
        locked: false,
      });
    }
    list.push(
      { label: "First mock exam", sub: "20 questions at the real 90-second pace", done: state.mockResults.length >= 1, date: state.mockResults[0]?.date, locked: false },
      { label: "Weak-area drills", sub: "Answer at least 15 practice questions", done: state.practiceAnswered >= 15, locked: false },
      { label: "Final mock exam", sub: "A second timed mock, at or above the 70% prep benchmark", done: state.mockResults.length >= 2, date: state.mockResults[1]?.date, locked: false },
      { label: "Exam day", sub: `${examWindow.label} · ${examWindow.dates} · Prometric centre`, done: false, locked: daysToExam > 0 }
    );
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, examWindow, daysToExam]);

  const doneMilestones = milestones.filter((m) => m.done).length;
  const journeyPct = Math.round((doneMilestones / milestones.length) * 100);
  const youAreHere = milestones.findIndex((m) => !m.done);

  // ---- mock timer ----
  useEffect(() => {
    if (!mockQs || mockDone) return;
    if (mockSeconds <= 0) {
      finishMock();
      return;
    }
    const id = window.setInterval(() => setMockSeconds((s) => s - 1), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockQs, mockSeconds, mockDone]);

  function startMock() {
    const qs = shuffle(QUESTIONS).slice(0, 20);
    setMockQs(qs);
    setMockAnswers({});
    setMockSeconds(20 * 90);
    setMockDone(null);
    setMockReview(false);
    toast("Mock started — 20 questions, 30 minutes, 90 seconds each. Good luck.");
  }

  function finishMock() {
    if (!mockQs) return;
    let score = 0;
    for (const q of mockQs) if (mockAnswers[q.id] === q.answer) score += 1;
    const pct = Math.round((score / mockQs.length) * 100);
    const result: MockResult = { date: new Date().toISOString().slice(0, 10), score, total: mockQs.length, pct };
    update({ mockResults: [...state.mockResults, result] });
    setMockDone(result);
    toast(`Mock finished: ${score}/${mockQs.length} (${pct}%). ${pct >= MOCK_BENCHMARK ? "At or above the 70% prep benchmark — well done." : "Below the 70% prep benchmark — review the wrong answers below."}`);
  }

  // ---- study plan ----
  const plan = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(examWindow.examStart + "T00:00:00");
    const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000));
    const weeks = Math.max(1, Math.ceil(totalDays / 7));
    const hpw = state.hoursPerWeek;
    const totalHours = weeks * hpw;
    const midW: Record<string, number> = {
      ethics: 12.5, quant: 12.5, economics: 7.5, fsa: 12.5, corporate: 7.5,
      equities: 12.5, "fixed-income": 12.5, derivatives: 7.5, alternatives: 7.5, portfolio: 10,
    };
    const sumMid = 102.5;
    const topicHours = TOPICS.map((t) => ({ t, hours: (totalHours * (midW[t.id] ?? 10)) / sumMid }));
    // cumulative boundaries in study hours
    let cum = 0;
    const bounds = topicHours.map((th) => {
      const from = cum;
      cum += th.hours;
      return { t: th.t, from, to: cum };
    });
    const rows: { n: number; from: Date; to: Date; focus: string; type: "study" | "review" | "mock" }[] = [];
    for (let w = 1; w <= weeks; w++) {
      const from = new Date(start.getTime() + (w - 1) * 7 * 86400000);
      const to = new Date(Math.min(end.getTime(), start.getTime() + w * 7 * 86400000 - 86400000));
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
  }, [examWindow, state.hoursPerWeek]);

  // ---- flashcards due ----
  const flashDeck = useMemo(() => {
    const now = Date.now();
    return FLASHCARDS.filter((c) => flashTopic === "all" || c.topic === flashTopic).map((c) => {
      const s = state.flash[String(c.id)];
      return { c, due: !s || s.due <= now, reviews: s?.reviews ?? 0 };
    });
  }, [flashTopic, state.flash]);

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

  function logHours() {
    const n = parseFloat(hoursInput);
    if (!n || n <= 0) {
      toast("Enter the hours you studied, e.g. 2.5.");
      return;
    }
    update({ hoursLogged: state.hoursLogged + n });
    setHoursInput("");
    toast(`Logged ${n} study hours — ${Math.round(state.hoursLogged + n)} of ${TARGET_HOURS} so far. Keep going.`);
  }

  function markTopicDone(tid: string) {
    if (state.topicsDone[tid]) {
      const next = { ...state.topicsDone };
      delete next[tid];
      update({ topicsDone: next });
      toast("Topic marked as not done.");
    } else {
      update({ topicsDone: { ...state.topicsDone, [tid]: new Date().toISOString().slice(0, 10) } });
      toast("Topic complete — nice work. One step closer to exam day.");
    }
  }

  function answerPractice(qid: number, opt: number, correct: boolean) {
    if (revealed[qid]) return;
    setSelected((s) => ({ ...s, [qid]: opt }));
    setRevealed((r) => ({ ...r, [qid]: true }));
    const key = String(qid);
    if (state.practice[key] === undefined) {
      update({
        practice: { ...state.practice, [key]: correct },
        practiceAnswered: state.practiceAnswered + 1,
      });
    } else {
      update({ practice: { ...state.practice, [key]: correct } });
    }
  }

  const filteredTopics = useMemo(() => {
    const q = topicFilter.trim().toLowerCase();
    const list = TOPICS.filter(
      (t) => !q || t.name.toLowerCase().includes(q) || t.short.toLowerCase().includes(q)
    );
    const weightMid = (w: string) => {
      const m = w.match(/([\d.]+)–([\d.]+)/);
      return m ? (parseFloat(m[1]) + parseFloat(m[2])) / 2 : 0;
    };
    if (topicSort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (topicSort === "questions")
      return [...list].sort((a, b) => weightMid(b.weight) - weightMid(a.weight));
    return [...list].sort((a, b) => weightMid(b.weight) - weightMid(a.weight));
  }, [topicFilter, topicSort]);

  const practiceList = QUESTIONS.filter((q) => practiceTopic === "all" || q.topic === practiceTopic);

  const nextActions: string[] = [];
  if (!state.enrolled) nextActions.push("Register for your exam window with CFA Institute — check the deadlines in the Exam guide first.");
  if (!state.planSet) nextActions.push("Set your study plan: pick a window and weekly hours, then follow the week-by-week schedule.");
  if (weakestTopics.length && weakestTopics[0].r < 100)
    nextActions.push(`Work on your weakest topic: ${weakestTopics[0].t.name} (readiness ${weakestTopics[0].r}%). Read its guide, then try its practice questions.`);
  if (state.hoursLogged < TARGET_HOURS)
    nextActions.push(`Log more study hours — you are at ${Math.round(state.hoursLogged)} of ~${TARGET_HOURS}. Even 30 focused minutes a day adds up.`);
  if (state.mockResults.length === 0) nextActions.push("Take your first timed mock — 20 questions at the real 90-second pace — to find your real weak spots.");
  else if (bestMock < MOCK_BENCHMARK) nextActions.push(`Your best mock is ${bestMock}% against the 70% prep benchmark — review the wrong answers and drill those topics.`);
  if (dueCards.length > 0) nextActions.push(`Review ${dueCards.length} flashcard${dueCards.length === 1 ? "" : "s"} due now.`);
  if (nextActions.length === 0) nextActions.push("You are in great shape — keep the mocks going and do a final spaced review the week before the exam.");

  const activeTopicObj = TOPICS.find((t) => t.id === activeTopic) ?? null;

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

  return (
    <div className="container-fluid p-0">
      <div className="row g-0">
        {/* Sidebar */}
        <aside className="col-lg-3 col-xl-2 sidebar p-3 no-print">
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="fs-3" aria-hidden="true">🎓</span>
            <div>
              <div className="fw-bold lh-1">CFA Level I Prep</div>
              <small className="text-muted">Your road to exam day</small>
            </div>
          </div>
          <p className="small text-muted mt-2">
            2027 exam · 180 questions · ~300 study hours. Facts verified {FACTS.updated} — confirm
            against CFA Institute before registering.
          </p>
          <nav className="d-grid gap-1" aria-label="Sections">
            {NAV.map((n) => (
              <button
                key={n.id}
                className={`nav-link-cfa ${view === n.id ? "active" : ""}`}
                onClick={() => setView(n.id)}
                aria-current={view === n.id ? "page" : undefined}
              >
                <span aria-hidden="true">{n.icon}</span> {n.label}
                {n.id === "flashcards" && dueCards.length > 0 && (
                  <span className="badge rounded-pill text-bg-warning ms-auto">{dueCards.length} due</span>
                )}
                {n.id === "topics" && (
                  <span className="badge rounded-pill badge-soft ms-auto">
                    {topicsDoneCount}/10
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="card mt-3 p-3">
            <div className="d-flex justify-content-between small">
              <span>Journey</span>
              <strong>{journeyPct}%</strong>
            </div>
            <div className="progress progress-thin mt-2" role="progressbar" aria-valuenow={journeyPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-bar" style={{ width: `${journeyPct}%` }} />
            </div>
            <div className="d-flex justify-content-between small mt-2">
              <span>Readiness</span>
              <strong>{readiness}/100</strong>
            </div>
            <div className="progress progress-thin mt-2" role="progressbar" aria-valuenow={readiness} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-bar bg-success" style={{ width: `${readiness}%` }} />
            </div>
            <div className="small text-muted mt-2">
              {examWindow.label}: {daysToExam >= 0 ? `${daysToExam} days to go` : "exam window has passed"}
            </div>
            <button
              className="btn btn-sm btn-outline-secondary w-100 mt-2 no-print"
              onClick={() => {
                if (window.confirm("Reset all progress? This clears your topics, hours, practice, mocks and flashcards.")) {
                  update({ ...DEFAULT_STATE, examWindowId: state.examWindowId });
                  toast("Progress reset. Fresh start — you have got this.");
                }
              }}
            >
              Reset progress
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="col-lg-9 col-xl-10 p-3 p-md-4">
          <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-3 no-print">
            <div>
              <h1 className="h4 mb-0">{NAV.find((n) => n.id === view)?.label}</h1>
              <small className="text-muted">CFA Level I · 2027 syllabus · progress saves in your browser</small>
            </div>
            <div className="d-flex gap-2">
              <button className="btn btn-outline-secondary btn-sm" onClick={toggleTheme} aria-label="Toggle dark mode">
                {theme === "dark" ? "☀ Light" : "◐ Dark"}
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}>
                ⎙ Print
              </button>
            </div>
          </div>

          {/* ============ JOURNEY ============ */}
          {view === "journey" && (
            <div>
              <div className="hero p-4 mb-3">
                <h2 className="h3">Your journey to exam day</h2>
                <p className="mb-3">
                  {state.enrolled
                    ? `You are registered for ${examWindow.label} (${examWindow.dates}) — ${daysToExam >= 0 ? `${daysToExam} days to go` : "the window has passed"}. One steady step at a time.`
                    : "You have not enrolled yet — and that is fine. Pick a window, set your plan, and take the first step this week."}
                </p>
                <div className="row g-3">
                  <div className="col-6 col-md-3">
                    <div className="fw-bold fs-4">{journeyPct}%</div>
                    <small>journey complete</small>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="fw-bold fs-4">{Math.round(state.hoursLogged)} / {TARGET_HOURS}</div>
                    <small>study hours logged</small>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="fw-bold fs-4">{topicsDoneCount} / 10</div>
                    <small>topics complete</small>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="fw-bold fs-4">{state.mockResults.length}</div>
                    <small>mock exams taken</small>
                  </div>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-7">
                  <div className="card p-3">
                    <h3 className="h5">Your roadmap</h3>
                    <p className="small text-muted">
                      {youAreHere >= 0
                        ? `You are here: ${milestones[youAreHere].label}. ${milestones.length - doneMilestones} milestone${milestones.length - doneMilestones === 1 ? "" : "s"} to go.`
                        : "Every milestone is done — exam day is yours."}
                    </p>
                    <div>
                      {milestones.map((m, i) => (
                        <div key={i} className="d-flex gap-2">
                          <div className="d-flex flex-column align-items-center">
                            <span className={`milestone-dot ${m.done ? "done" : i === youAreHere ? "now" : ""}`}>
                              {m.done ? "✓" : i === youAreHere ? "▶" : i + 1}
                            </span>
                            {i < milestones.length - 1 && <span className={`milestone-line ${m.done ? "done" : ""}`} />}
                          </div>
                          <div className="pb-3">
                            <div className="fw-semibold">
                              {m.label}
                              {i === youAreHere && <span className="badge text-bg-warning ms-2">You are here</span>}
                              {m.locked && <span className="badge badge-soft ms-2">Locked until exam day</span>}
                            </div>
                            <div className="small text-muted">
                              {m.sub}
                              {m.date ? ` · reached ${m.date}` : ""}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="col-md-5">
                  <div className="card p-3 mb-3">
                    <h3 className="h5">What is left</h3>
                    <ul className="mb-0">
                      <li>{10 - topicsDoneCount} topic{10 - topicsDoneCount === 1 ? "" : "s"} remaining</li>
                      <li>{Math.max(0, 2 - state.mockResults.length)} mock exam{Math.max(0, 2 - state.mockResults.length) === 1 ? "" : "s"} remaining (first + final)</li>
                      <li>{Math.max(0, TARGET_HOURS - Math.round(state.hoursLogged))} study hours to the ~{TARGET_HOURS}-hour target</li>
                      <li>{daysToExam >= 0 ? `${daysToExam} days` : "0 days"} until {examWindow.label} ({examWindow.dates})</li>
                    </ul>
                  </div>
                  <div className="card p-3 mb-3">
                    <h3 className="h5">Log study hours</h3>
                    <p className="small text-muted">CFA Institute recommends about {TARGET_HOURS} hours of study. Log each session — small, steady sessions beat cramming.</p>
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
                    <small className="text-muted">{Math.round(state.hoursLogged)} of ~{TARGET_HOURS} hours ({Math.round(hoursFrac * 100)}%)</small>
                  </div>
                  <div className="card p-3">
                    <h3 className="h5">Get started</h3>
                    <div className="d-grid gap-2">
                      {!state.enrolled && (
                        <button className="btn btn-primary" onClick={() => { update({ enrolled: true }); toast("Enrolled — milestone reached. Now set your study plan."); }}>
                          Mark myself enrolled
                        </button>
                      )}
                      <button className="btn btn-outline-primary" onClick={() => setView("plan")}>Set up my study plan →</button>
                      <button className="btn btn-outline-primary" onClick={() => setView("topics")}>Start the first topic →</button>
                      <button className="btn btn-outline-primary" onClick={() => setView("practice")}>Try practice questions →</button>
                    </div>
                    <p className="small text-muted mt-3 mb-0">
                      Not a CFA Institute product. This app is an independent study aid — verify exam
                      dates, fees, and rules at cfainstitute.org before registering.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ STUDY PLAN ============ */}
          {view === "plan" && (
            <div>
              <div className="card p-3 mb-3">
                <h3 className="h5">Build your plan</h3>
                <div className="row g-3 align-items-end">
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
                  {plan.weeks} weeks until {examWindow.label} · about {plan.totalHours} planned study hours
                  at {state.hoursPerWeek} hours a week (CFA Institute recommends ~{TARGET_HOURS} hours).
                  {plan.totalHours < TARGET_HOURS
                    ? ` That is below the ~${TARGET_HOURS}-hour target — consider raising your weekly hours or picking a later window.`
                    : " That meets the ~300-hour target — well planned."}
                  {" "}Review weeks are built in every fifth week, with a mock at about 70% of the way and a final mock in the last week.
                </p>
              </div>
              <div className="card p-3">
                <h3 className="h5">Week-by-week plan — {examWindow.label}</h3>
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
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
                          <td>{fmtDate(r.from)} – {fmtDate(r.to)}</td>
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
                <p className="small text-muted mb-0">
                  Spaced review works: revisiting a topic a week after first learning it, then again a
                  month later, moves it from short-term memory into the kind that survives exam day.
                  Tick weeks off as you finish them.
                </p>
              </div>
            </div>
          )}

          {/* ============ TOPICS ============ */}
          {view === "topics" && (
            <div>
              <div className="card p-3 mb-3">
                <div className="row g-2 align-items-end">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="topic-search">Search topics</label>
                    <input id="topic-search" className="form-control" placeholder="e.g. bonds, ethics, DuPont…" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)} />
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
                    <div className="small text-muted">{filteredTopics.length} of 10 topics · {topicsDoneCount} complete</div>
                  </div>
                </div>
              </div>
              <div className="table-responsive">
                <table className="table table-hover table-cfa">
                  <thead>
                    <tr>
                      <th>Topic</th><th>2027 weight</th><th>Questions</th><th>Study hours</th><th>Status</th><th></th>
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
              <p className="small text-muted">
                Weights are the 2027 CFA Institute topic weights — they changed from 2026 (notably Ethics
                down from 15–20% and Quantitative Methods up from 6–9%). Question counts are the weight
                applied to 180 questions. Study hours are the weight applied to the ~300-hour recommendation.
              </p>

              {activeTopicObj && (
                <div className="card p-4 mt-3" role="dialog" aria-label={`${activeTopicObj.name} guide`}>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <h3 className="h4">{activeTopicObj.name}</h3>
                      <p className="mb-1">
                        <span className="badge text-bg-primary me-2">{activeTopicObj.weight} of the exam</span>
                        <span className="badge badge-soft me-2">{activeTopicObj.questions}</span>
                        <span className="badge badge-soft">{activeTopicObj.hours}</span>
                      </p>
                      <p className="small text-muted mb-0">{activeTopicObj.weightNote}</p>
                    </div>
                    <button className="btn btn-sm btn-outline-secondary no-print" onClick={() => setActiveTopic(null)}>Close ✕</button>
                  </div>
                  <hr />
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
                  <h4 className="h6 mt-3">Key formulas</h4>
                  {activeTopicObj.formulas.map((f, i) => (
                    <div key={i} className="mb-2">
                      <strong>{f.name}</strong>
                      <div className="formula-chip mt-1">{f.formula}</div>
                      <small className="text-muted">{f.note}</small>
                    </div>
                  ))}
                  <div className="d-flex flex-wrap gap-2 mt-3 no-print">
                    <button
                      className={`btn ${state.topicsDone[activeTopicObj.id] ? "btn-outline-success" : "btn-success"}`}
                      onClick={() => markTopicDone(activeTopicObj.id)}
                    >
                      {state.topicsDone[activeTopicObj.id] ? "✓ Done — mark as not done" : "Mark topic complete"}
                    </button>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => { setPracticeTopic(activeTopicObj.id); setView("practice"); }}
                    >
                      Practise {activeTopicObj.short} questions →
                    </button>
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => { setFlashTopic(activeTopicObj.name); setView("flashcards"); }}
                    >
                      Flashcards for this topic →
                    </button>
                  </div>
                  <div className="mt-3">
                    <h4 className="h6">Your accuracy on this topic</h4>
                    {perTopicAcc[activeTopicObj.id] ? (
                      <p className="mb-0">
                        {perTopicAcc[activeTopicObj.id].correct} of {perTopicAcc[activeTopicObj.id].total} practice questions correct
                        ({Math.round((perTopicAcc[activeTopicObj.id].correct / perTopicAcc[activeTopicObj.id].total) * 100)}%).
                      </p>
                    ) : (
                      <p className="text-muted mb-0">No practice questions answered yet for this topic.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============ PRACTICE ============ */}
          {view === "practice" && (
            <div>
              <div className="card p-3 mb-3">
                <div className="row g-3 align-items-end">
                  <div className="col-md-4">
                    <h3 className="h5 mb-1">Practice questions</h3>
                    <p className="small text-muted mb-0">
                      30 original questions written for this app — not CFA Institute questions.
                      Your accuracy so far: {practiceTotal > 0 ? `${practiceCorrect}/${practiceTotal} (${Math.round(practiceAcc * 100)}%)` : "none answered yet"}.
                    </p>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="practice-topic">Filter by topic</label>
                    <select id="practice-topic" className="form-select" value={practiceTopic} onChange={(e) => setPracticeTopic(e.target.value)}>
                      <option value="all">All topics (30)</option>
                      {TOPICS.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <button className="btn btn-primary w-100" onClick={startMock} disabled={!!mockQs && !mockDone}>
                      ▶ Start timed mock — 20 questions, 30:00
                    </button>
                    <small className="text-muted d-block mt-1 text-center">Real pace: 90 seconds per question.</small>
                  </div>
                </div>
              </div>

              {/* Timed mock */}
              {mockQs && !mockDone && (
                <div className="card p-3 mb-3 border-primary">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <h3 className="h5 mb-0">Timed mock exam</h3>
                    <div className="d-flex align-items-center gap-3">
                      <span className={`fs-5 fw-bold ${mockSeconds <= 60 ? "text-danger" : ""}`} aria-live="polite">
                        ⏱ {Math.floor(mockSeconds / 60)}:{String(mockSeconds % 60).padStart(2, "0")}
                      </span>
                      <span className="badge text-bg-primary">
                        {Object.keys(mockAnswers).length} / {mockQs.length} answered
                      </span>
                      <button className="btn btn-success btn-sm" onClick={finishMock}>Submit mock</button>
                    </div>
                  </div>
                  <div className="progress progress-thin mt-2" role="progressbar" aria-valuenow={mockSeconds} aria-valuemin={0} aria-valuemax={1800}>
                    <div className="progress-bar" style={{ width: `${(mockSeconds / 1800) * 100}%` }} />
                  </div>
                  {mockQs.map((q, qi) => (
                    <div key={q.id} className="border rounded p-3 mt-3">
                      <p className="mb-2">
                        <strong>Q{qi + 1}.</strong> <span className="badge badge-soft ms-1">{q.topicName}</span>
                      </p>
                      <p>{q.question}</p>
                      <div className="d-grid gap-2">
                        {q.options.map((opt, oi) => (
                          <button
                            key={oi}
                            className={`btn text-start ${mockAnswers[q.id] === oi ? "btn-primary" : "btn-outline-secondary"}`}
                            onClick={() => setMockAnswers((a) => ({ ...a, [q.id]: oi }))}
                          >
                            {String.fromCharCode(65 + oi)}. {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button className="btn btn-success mt-3" onClick={finishMock}>Submit mock</button>
                </div>
              )}

              {mockDone && (
                <div className="card p-3 mb-3 border-success">
                  <h3 className="h5">Mock result — {mockDone.score}/{mockDone.total} ({mockDone.pct}%)</h3>
                  <p className="mb-2">
                    {mockDone.pct >= MOCK_BENCHMARK
                      ? "At or above the 70% prep benchmark — strong work. Keep it up and aim to repeat it."
                      : "Below the 70% prep benchmark — that is what practice is for. Review the wrong answers below, then drill those topics."}
                  </p>
                  <small className="text-muted d-block mb-2">
                    The 70% mock target is guidance from prep providers, not an official CFA Institute
                    figure — CFA Institute does not publish a pass percentage.
                  </small>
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
                  {mockReview && mockQs && (
                    <div className="mt-3">
                      {mockQs
                        .filter((q) => mockAnswers[q.id] !== q.answer)
                        .map((q) => (
                          <div key={q.id} className="border rounded p-3 mb-2">
                            <p className="mb-1"><strong>{q.topicName}:</strong> {q.question}</p>
                            <p className="mb-1 text-danger">Your answer: {mockAnswers[q.id] !== undefined ? q.options[mockAnswers[q.id]] : "No answer"}</p>
                            <p className="mb-1 text-success">Correct answer: {q.options[q.answer]}</p>
                            <p className="mb-0 small">{q.explanation}</p>
                          </div>
                        ))}
                      {mockQs.filter((q) => mockAnswers[q.id] !== q.answer).length === 0 && (
                        <p className="text-success mb-0">A perfect mock — every answer correct.</p>
                      )}
                    </div>
                  )}
                  <p className="small text-muted mt-3 mb-0">
                    Mock history: {state.mockResults.map((m) => `${m.date} ${m.score}/${m.total} (${m.pct}%)`).join(" · ")}
                  </p>
                </div>
              )}

              {/* Practice list */}
              <h3 className="h5 mt-3">Practice — {practiceTopic === "all" ? "all topics" : TOPICS.find((t) => t.id === practiceTopic)?.name}</h3>
              {practiceList.map((q, qi) => (
                <div key={q.id} className="card p-3 mb-3">
                  <p className="mb-2">
                    <strong>Q{qi + 1}.</strong> <span className="badge badge-soft ms-1">{q.topicName}</span>
                  </p>
                  <p>{q.question}</p>
                  <div className="d-grid gap-2">
                    {q.options.map((opt, oi) => {
                      const isSelected = selected[q.id] === oi;
                      const isCorrect = q.answer === oi;
                      const show = revealed[q.id];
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
                          disabled={show}
                          onClick={() => answerPractice(q.id, oi, oi === q.answer)}
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                          {show && isCorrect ? " ✓" : ""}
                          {show && isSelected && !isCorrect ? " ✗" : ""}
                        </button>
                      );
                    })}
                  </div>
                  {revealed[q.id] && (
                    <div className="alert alert-info mt-3 mb-0">
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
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
                      {FLASHCARDS.length} cards. {dueCards.length} due now ·{" "}
                      {Object.keys(state.flash).length} reviewed at least once.
                      Grade each card honestly: Again brings it back in ~10 minutes, Hard in a day,
                      Good in 3 days, Easy in a week.
                    </p>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="flash-topic">Filter by topic</label>
                    <select
                      id="flash-topic"
                      className="form-select"
                      value={flashTopic}
                      onChange={(e) => { setFlashTopic(e.target.value); setCardIndex(0); setFlipped(false); }}
                    >
                      <option value="all">All topics</option>
                      {[...new Set(FLASHCARDS.map((c) => c.topic))].map((t) => (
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
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setFlipped((f) => !f); }}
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
                <h3 className="h6">All {FLASHCARDS.length} cards</h3>
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead><tr><th>Card</th><th>Topic</th><th>Status</th></tr></thead>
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
                      <li>Topic coverage: {topicsDoneCount}/10 topics — <strong>{Math.round(coverage * 40)}/40</strong></li>
                      <li>Hours studied: {Math.round(state.hoursLogged)} of ~{TARGET_HOURS} — <strong>{Math.round(hoursFrac * 25)}/25</strong></li>
                      <li>Practice accuracy: {practiceTotal > 0 ? `${Math.round(practiceAcc * 100)}%` : "no questions yet"} — <strong>{Math.round(practiceAcc * 20)}/20</strong></li>
                      <li>Mock performance: best {bestMock}% vs the 70% prep benchmark — <strong>{Math.round(Math.min(bestMock / MOCK_BENCHMARK, 1) * 15)}/15</strong></li>
                    </ul>
                    <p className="small text-muted mt-2 mb-0">
                      The 70% mock benchmark is guidance from prep providers, not an official CFA
                      Institute figure. CFA Institute does not publish a pass percentage; the minimum
                      passing score is 1600 on the 1000–1900 scale.
                    </p>
                  </div>
                </div>
                <div className="col-md-7">
                  <div className="card p-3 mb-3">
                    <h3 className="h5">Per-topic readiness</h3>
                    <p className="small text-muted">50 points for completing the topic guide, 50 for practice accuracy on that topic.</p>
                    {TOPICS.map((t) => {
                      const r = topicReadiness(t.id);
                      return (
                        <div key={t.id} className="mb-2">
                          <div className="d-flex justify-content-between small">
                            <span>
                              {t.name}
                              {state.topicsDone[t.id] ? " ✓" : ""}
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
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setView("topics")}>Open topic guides</button>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setView("practice")}>Practise questions</button>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setView("flashcards")}>Review flashcards</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ EXAM GUIDE ============ */}
          {view === "guide" && (
            <div>
              <div className="alert alert-warning">
                <strong>Check before you register.</strong> Dates and deadlines below were verified
                Nov 28, 2026. CFA Institute can change them — confirm every date and fee at
                cfainstitute.org before you pay or book travel.
              </div>
              <div className="card p-3 mb-3">
                <h3 className="h5">2027 Level I exam windows</h3>
                <p className="small text-muted">Level I is offered 4 times a year — February, May, August, November — at Prometric test centres.</p>
                <div className="table-responsive">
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
          )}

          {/* ============ FORMULAS ============ */}
          {view === "formulas" && (
            <div>
              <div className="card p-3 mb-3">
                <div className="row g-2 align-items-end">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="formula-search">Search the formula sheet</label>
                    <input id="formula-search" className="form-control" placeholder="e.g. CAPM, duration, DuPont…" value={formulaFilter} onChange={(e) => setFormulaFilter(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <p className="small text-muted mb-0">
                      Every key formula from the topic guides, in one printable sheet. Print this page
                      (Print button, top right) for a last-week revision sheet.
                    </p>
                  </div>
                </div>
              </div>
              {TOPICS.map((t) => {
                const q = formulaFilter.trim().toLowerCase();
                const formulas = t.formulas.filter(
                  (f) => !q || f.name.toLowerCase().includes(q) || f.formula.toLowerCase().includes(q)
                );
                if (formulas.length === 0) return null;
                return (
                  <div key={t.id} className="card p-3 mb-3">
                    <h3 className="h5">{t.name} <span className="badge text-bg-primary ms-1">{t.weight}</span></h3>
                    <div className="table-responsive">
                      <table className="table table-sm">
                        <thead><tr><th>Formula</th><th>Expression</th><th>Note</th></tr></thead>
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
                  </div>
                );
              })}
            </div>
          )}

          <footer className="small text-muted mt-4 pb-3">
            CFA Level I Prep — independent study aid, not affiliated with or endorsed by CFA Institute.
            CFA® and Chartered Financial Analyst® are trademarks of CFA Institute. Exam facts verified
            Nov 28, 2026 — confirm dates, fees, and rules at cfainstitute.org before registering.
            Your progress is stored only in this browser (localStorage); nothing is sent anywhere.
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
    </div>
  );
}
