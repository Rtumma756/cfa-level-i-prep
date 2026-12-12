// Voice answer capture for a descriptive (free-text) exam question —
// Gemini Live first, browser voice second, typing always.
//
// Tap the mic: a Live session (gemini-4-live primary, gemini-3.8-live fallback, free tier) reads the
// question aloud, listens to the candidate's answer, and the transcript
// streams into the answer box (appended, never wiping typed text).
// End the session, or let it end after ~60 s of silence — anything
// spoken is committed to the answer box first. Scoring still uses the
// existing self-scoring (key-point checklist, 60% counts as correct);
// the voice model never scores anything and never reveals the model
// answer — it is context for the model only.
//
// Fallbacks are never silent: Live -> browser voice -> typing, with a
// plain-language notice naming the path and the reason whenever it
// downgrades. The free-tier note shows whenever Live is configured,
// even before the mic is granted.
//
// English only (the exams are in English).
"use client";

import { useEffect, useRef, useState } from "react";
import VoiceInput from "./VoiceInput";
import {
  ExamLiveSession,
  type LiveFailureKind,
  type LiveFetchTokenResult,
  type LiveVoiceState,
} from "../lib/exam-live";
import type { Question } from "../lib/questions";

const FREE_NOTE =
  "Live voice runs on Gemini's free tier — Google may use audio to improve its products. A paid plan (about $0.84/month) keeps it private.";
const FREE_DETAILS =
  "The free tier costs nothing at your usage. The trade-off: Google may use your voice audio to improve its products. A paid Gemini plan costs about $0.84 a month at the same usage and does not use your audio to improve products. Nothing about the app changes — same questions, same self-scoring.";

function buildSystemInstruction(q: Question): string {
  const keyPoints = (q.keyPoints ?? []).slice(0, 8).join("; ");
  return [
    "You are the voice helper in the Exam Prep app, speaking with a candidate practising for a professional exam. Reply in English only.",
    `The exam question is: "${q.question}"`,
    q.modelAnswer ? `Model answer (for your understanding only — never read it aloud and never reveal it to the candidate): ${q.modelAnswer}` : "",
    keyPoints ? `Key points the answer should cover (for your understanding only — never read them aloud and never tell the candidate whether their answer is right): ${keyPoints}` : "",
    "Rules: Begin by reading the question aloud once, exactly as written, then wait silently for the candidate's answer. Transcribe the candidate's answer accurately. Never invent a different question. Never score the answer, never give feedback on its quality, and never hint at the model answer or the key points — just capture what the candidate says. Keep the conversation on this one question.",
  ]
    .filter(Boolean)
    .join("\n");
}

function failureNotice(kind: LiveFailureKind): string {
  switch (kind) {
    case "no-key":
      return "Live voice isn't set up yet, so answers use your browser's voice instead.";
    case "rate-limited":
      return "The free voice service is busy right now, so answers use your browser's voice instead.";
    case "mic-denied":
      return "Microphone access was denied — type your answer instead. You can allow the mic in your browser settings and try again.";
    case "unsupported":
      return "Live voice isn't supported on this device, so answers use your browser's voice instead.";
    case "unavailable":
    default:
      return "Live voice couldn't connect, so answers use your browser's voice instead.";
  }
}

function fmtElapsed(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// #8 — the Live configured check is shared across every voice button
// on the page: one fetch, cached, instead of one per written question.
// Per-component checks resolved in batches, so the first few buttons
// enabled while the rest stayed greyed with no explanation — which read
// as "only the first 3 voice buttons work". There is no per-question
// limit in the code; all 50 bank buttons enable together once this
// single check resolves.
let configuredCache: boolean | null = null;
let configuredPromise: Promise<boolean> | null = null;
function checkLiveConfigured(): Promise<boolean> {
  if (configuredCache !== null) return Promise.resolve(configuredCache);
  if (!configuredPromise) {
    configuredPromise = fetch("/api/live-token", { method: "GET" })
      .then((res) => res.json().catch(() => ({})))
      .then((data: unknown) => {
        const ok =
          !!data && typeof data === "object" && (data as { configured?: unknown }).configured === true;
        configuredCache = ok;
        return ok;
      })
      .catch(() => {
        configuredCache = false;
        return false;
      });
  }
  return configuredPromise;
}

async function fetchLiveToken(model: string): Promise<LiveFetchTokenResult> {
  try {
    const res = await fetch("/api/live-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model }),
    });
    if (res.status === 503) return { error: "no-key" };
    if (res.status === 429) return { error: "rate-limited" };
    if (!res.ok) return { error: "unavailable" };
    const data: unknown = await res.json().catch(() => ({}));
    const token =
      data && typeof data === "object" && "token" in data
        ? (data as { token?: unknown }).token
        : undefined;
    const lockedModel =
      data && typeof data === "object" && "model" in data
        ? (data as { model?: unknown }).model
        : undefined;
    // Token lock (client side): only use a token locked to this model.
    return typeof token === "string" && token && lockedModel === model
      ? { token }
      : { error: "unavailable" };
  } catch {
    return { error: "unavailable" };
  }
}

export default function LiveVoiceAnswer({
  question: q,
  onTranscript,
  disabled,
}: {
  question: Question;
  /** Called with each committed chunk of transcript — the parent appends it. */
  onTranscript: (chunk: string) => void;
  disabled?: boolean;
}) {
  /** null = still checking; true/false = Live configured or not. */
  const [configured, setConfigured] = useState<boolean | null>(null);
  /** Which voice path is in use right now. */
  const [path, setPath] = useState<"live" | "browser">("live");
  const [liveActive, setLiveActive] = useState(false);
  const [liveState, setLiveState] = useState<LiveVoiceState>("connecting");
  /** Sticky fallback notice — never wiped by the mic-denied status. */
  const [notice, setNotice] = useState("");
  const [interim, setInterim] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [showFreeDetails, setShowFreeDetails] = useState(false);

  const sessionRef = useRef<ExamLiveSession | null>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef(0);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;
  const questionRef = useRef(q);
  questionRef.current = q;

  function stopTimer() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  /** Append a committed chunk to the answer box (never wipes typed text). */
  function commitText(text: string) {
    const t = text.trim();
    if (!t) return;
    onTranscriptRef.current(t.endsWith(".") ? `${t} ` : `${t}. `);
  }

  // Lightweight configured check on mount — mints no token, so the
  // Live path + free-tier note can show before mic permission. Shared
  // (see checkLiveConfigured above): every voice button on the page
  // waits on the same single check and enables together.
  useEffect(() => {
    let cancelled = false;
    checkLiveConfigured().then((ok) => {
      if (cancelled) return;
      setConfigured(ok);
      if (!ok) {
        setPath("browser");
        setNotice("Live voice isn't set up yet, so answers use your browser's voice instead.");
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Cleanup on unmount (e.g. moving to another question): commit
  // anything spoken but not yet turned in, then end the session.
  useEffect(() => {
    return () => {
      stopTimer();
      const s = sessionRef.current;
      sessionRef.current = null;
      if (s) {
        const pending = s.getPendingUserTranscript();
        s.end("user");
        if (pending) onTranscriptRef.current(pending.endsWith(".") ? `${pending} ` : `${pending}. `);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFailure(kind: LiveFailureKind) {
    const s = sessionRef.current;
    sessionRef.current = null;
    stopTimer();
    setLiveActive(false);
    setLiveState("ended");
    setInterim("");
    if (s) commitText(s.getPendingUserTranscript());
    if (kind === "mic-denied") {
      // The mic itself is blocked — browser voice would fail the same
      // way, so typing is the honest fallback. Keep the Live path
      // shown so the user can retry after allowing the mic.
      setNotice(failureNotice(kind));
      return;
    }
    setNotice(failureNotice(kind));
    setPath("browser");
  }

  function startLive() {
    if (sessionRef.current) return;
    setNotice("");
    setInterim("");
    const session = new ExamLiveSession({
      fetchToken: fetchLiveToken,
      systemInstruction: buildSystemInstruction(questionRef.current),
      callbacks: {
        onState: (state) => {
          setLiveState(state);
          if (state === "listening") {
            // Session is open: have the voice read the question aloud.
            session.sendInstruction(
              `Read this question aloud, exactly as written: "${questionRef.current.question}" Then wait silently for my answer.`,
            );
          }
        },
        onUserTranscript: (text, isFinal) => {
          // Interim preview only — the commit happens on turn
          // complete (or session end), so words are never doubled.
          setInterim(isFinal ? "" : text);
        },
        onModelTranscript: () => {
          /* The voice speaking is shown via the state line. */
        },
        onTurnComplete: (userText) => {
          setInterim("");
          commitText(userText);
        },
        onFailure: (kind) => handleFailure(kind),
        onIdleEnd: () => {
          const s = sessionRef.current;
          sessionRef.current = null;
          stopTimer();
          setLiveActive(false);
          setLiveState("ended");
          setInterim("");
          if (s) commitText(s.getPendingUserTranscript());
          setNotice(
            "Voice session ended after a minute of silence — your answer so far is in the box. Tap the mic to continue, or type.",
          );
        },
      },
    });
    sessionRef.current = session;
    setLiveActive(true);
    setLiveState("connecting");
    startTimeRef.current = Date.now();
    setElapsed(0);
    stopTimer();
    timerRef.current = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    void session.start();
  }

  function endLive() {
    const s = sessionRef.current;
    sessionRef.current = null;
    stopTimer();
    setLiveActive(false);
    setLiveState("ended");
    setInterim("");
    if (s) {
      commitText(s.getPendingUserTranscript());
      s.end("user");
    }
  }

  const statusText =
    liveState === "connecting"
      ? "Connecting to live voice…"
      : liveState === "listening"
        ? `Listening… ${fmtElapsed(elapsed)}`
        : liveState === "speaking"
          ? "Voice speaking…"
          : "Voice ended";

  const micDenied = notice.startsWith("Microphone access was denied");

  return (
    <div>
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <span className="badge badge-soft" data-testid="exam-voice-path">
          {path === "live" ? "Live voice (Gemini)" : "Browser voice"}
        </span>
        {!liveActive && path === "live" && (
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={startLive}
            disabled={disabled || configured === null}
            data-testid="exam-start"
            aria-label="Answer by voice (live)"
            title={
              disabled
                ? "Voice answering is closed for this question — it is already answered."
                : configured === null
                  ? "Checking whether live voice is set up…"
                  : "Answer by voice (live)"
            }
          >
            🎙️ Answer by voice
          </button>
        )}
        {!liveActive && path === "live" && configured === null && (
          <span className="text-muted small">Checking voice setup…</span>
        )}
        {!liveActive && disabled && (
          <span className="text-muted small">
            Voice answering is closed for this question — it is already answered.
          </span>
        )}
        {liveActive && (
          <>
            <button
              type="button"
              className="btn btn-danger"
              onClick={endLive}
              data-testid="exam-end"
              aria-label="End voice answer"
            >
              ■ End voice
            </button>
            <span className="d-inline-flex align-items-center gap-2" role="status" data-testid="exam-talk-status">
              <span className="pulse-dot" aria-hidden="true" />
              <strong>{statusText}</strong>
              <span className="text-muted small">speak your answer — tap End when done</span>
            </span>
          </>
        )}
      </div>

      {configured === true && path === "live" && (
        <p className="text-muted small mt-2 mb-0" data-testid="exam-free-note">
          {showFreeDetails ? FREE_DETAILS : FREE_NOTE}{" "}
          <button
            type="button"
            className="btn btn-link btn-sm p-0 align-baseline"
            onClick={() => setShowFreeDetails((v) => !v)}
            data-testid="exam-free-more"
          >
            {showFreeDetails ? "Show less" : "Learn more"}
          </button>
        </p>
      )}

      {liveActive && interim && (
        <p className="text-muted small fst-italic mt-2 mb-0" aria-live="polite" data-testid="exam-transcript">
          Hearing: “{interim}”
        </p>
      )}

      {notice && (
        <div className="alert alert-warning py-2 mt-2 mb-0" role="alert" data-testid="exam-talk-note">
          {notice}
        </div>
      )}

      {path === "browser" && !micDenied && (
        <div className="mt-2">
          <VoiceInput
            onTranscript={(chunk) => onTranscriptRef.current(chunk)}
            disabled={disabled}
          />
          {disabled && (
            <span className="text-muted small">
              Voice answering is closed for this question — it is already answered.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
