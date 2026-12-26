"use client";

/**
 * Exam Prep Genie — TALK ONLY (voice, no typing), English only.
 *
 * There is no Type mode: no text input, no typed messages, no
 * suggestion chips, no Hear-reply button. The panel is a Talk session
 * UI only: tap the button to start talking, speak, Genie answers out
 * loud (the reply is also shown as text in the session transcript),
 * tap End to stop.
 *
 * Talk is EPHEMERAL (standing rule): transcripts live in memory only
 * while the session runs and are discarded when it ends (End, idle
 * auto-end, or panel close). They are NEVER written to localStorage
 * or any persisted store — with no Type mode there is no persisted
 * chat history at all. Every Talk session starts fresh, and one
 * person's Talk history must never be available to another person who
 * later opens the app.
 *
 * Voice path: Gemini Live first (lib/genie-live.ts, free tier,
 * ephemeral token from /api/genie-live-token — the key never reaches
 * the browser), falling back to the Web Speech API when Live is not
 * set up, busy, or fails — and the panel always says which path is
 * active, in plain words. There is NO typing fallback: if no voice
 * path works, the panel shows a plain notice naming the reason.
 * Browser-voice answers come from lib/genie.ts (client-side only,
 * rule-based from the app's own live data and curated syllabus /
 * question bank / exam facts — no API key, no backend, no cost).
 * Live answers come from the same grounding via the live snapshot +
 * getProgressSnapshot tool. Real voice quality can only be confirmed
 * on the user's own phone.
 */
import { useEffect, useRef, useState } from "react";
import {
  answerQuestion,
  buildLiveSnapshot,
  buildLiveSystemInstruction,
  executeProgressSnapshot,
  FREE_TIER_DETAILS,
  FREE_TIER_MORE,
  FREE_TIER_NOTE,
  greetingFor,
  UI_STRINGS,
  type GenieContext,
} from "../lib/genie";
import { hasVoiceFor, pickVoice, speechLang } from "../lib/voice";
import { toSpeakableChunks } from "../lib/speakable";
import { playPcmAudio } from "../lib/audio-playback";
import {
  GenieLiveSession,
  liveTools,
  type LiveFailureKind,
  type LiveVoiceState,
} from "../lib/genie-live";

/** Cap on the in-memory Talk transcript (never persisted). */
const MAX_MESSAGES = 50;
/** Silence after speech started that ends the user's turn in Talk mode. */
const SILENCE_MS = 1800;
/** Delay before restarting recognition after it ends on its own. */
const RESTART_MS = 400;
/** Consecutive recognition errors before auto-retry stops (tap the circle to retry). */
const MAX_AUTO_RETRIES = 3;

interface Msg {
  id: number;
  role: "user" | "genie";
  text: string;
  greeting?: boolean;
  /** The user's question this Genie reply answers. */
  q?: string;
}

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string; isFinal: boolean }>>;
}

type RecognitionCtor = new () => RecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Voices load async — on iOS getVoices() is often empty on the first
 * call, so a reply must not conclude "no voice for this language"
 * until voiceschanged has had a chance to deliver the list.
 */
function getVoicesReady(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !window.speechSynthesis) return Promise.resolve([]);
  const have = window.speechSynthesis.getVoices();
  if (have.length) return Promise.resolve(have);
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.speechSynthesis.removeEventListener("voiceschanged", onChange);
      resolve(window.speechSynthesis.getVoices());
    };
    const onChange = () => finish();
    window.speechSynthesis.addEventListener("voiceschanged", onChange);
    setTimeout(finish, 1500);
  });
}

function GenieLamp() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 15c-1.5 0-2.5 1-2.5 2.2 0 .9.6 1.6 1.4 1.9C5.7 19.7 7 20 9 20h7.5c2.8 0 4.5-1.6 4.5-3.6 0-1.9-1.6-3.2-3.6-3.2-.3-2.3-1.6-4.3-3.5-5.4.3-.5.5-1.1.5-1.8 0-1.7-1.3-3-3-3s-3 1.3-3 3c0 .6.2 1.2.5 1.7C7.3 9.4 6.3 12 6 15Z"
        fill="currentColor"
      />
      <path d="M13.5 3.5c.8-.4 1.7-.6 2.5-.4M15.5 5.5c.6.3 1 .9 1.1 1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Which voice path is actually talking right now. Shown in the Talk
 * screen in plain words, so the user always knows what he is talking
 * to: "live" = Gemini Live, "browser" = the device voice, "none" =
 * no session running. */
type VoicePath = "live" | "browser" | "none";

type TalkNoteKey =
  | "micDenied"
  | "langNotSupported"
  | "retry"
  | "unsupported"
  | "cloudVoiceUnavailable"
  | "fallbackNoKey"
  | "fallbackRateLimited"
  | "fallbackFailed";
const TALK_NOTE_TEXT: Record<TalkNoteKey, string> = {
  micDenied: UI_STRINGS.micDenied,
  langNotSupported: "This device can't listen in English, so I can't hear you here.",
  retry: "Voice had a hiccup — listening again…",
  unsupported:
    "Talk isn't available in this browser — the live voice isn't set up and this browser can't listen either. Try Chrome on a phone or computer.",
  cloudVoiceUnavailable:
    "There's no English voice on this phone, and the cloud voice isn't available right now — so I can't read replies out loud. You can add a voice in iOS Settings > Accessibility > Spoken Content > Voices, then try again.",
  fallbackNoKey: "Live voice isn't set up yet, so Talk is using your browser's voice instead.",
  fallbackRateLimited:
    "The free voice service is busy right now, so Talk is using your browser's voice instead.",
  fallbackFailed: "Live voice couldn't connect, so Talk is using your browser's voice instead.",
};

export default function Genie({ ctx, disabled }: { ctx: GenieContext; disabled?: boolean }) {
  // Disabled while a Timed practice mock is paused (Option D):
  // pause must not become free study time via Genie.
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  /** A Talk session is running (Live or browser voice). False = the
   * idle start screen: greeting + "Tap to start talking". */
  const [talkActive, setTalkActive] = useState(false);
  /**
   * The Talk transcript — EPHEMERAL, memory only, never persisted.
   * Discarded on End, idle auto-end, or panel close. There is no
   * persisted chat history anywhere in this component.
   */
  const [talkMessages, setTalkMessages] = useState<Msg[]>([]);
  const [thinking, setThinking] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [talkUnsupported, setTalkUnsupported] = useState(false);
  const [talkNote, setTalkNote] = useState<TalkNoteKey | null>(null);
  const [micDenied, setMicDenied] = useState(false);
  const [langUnsupported, setLangUnsupported] = useState(false);
  const [voicePath, setVoicePath] = useState<VoicePath>("none");
  const [liveFreeExpanded, setLiveFreeExpanded] = useState(false);
  /** Live is configured (server key present), from a lightweight GET
   * on panel open that mints no token. The free-tier note shows
   * whenever this is true — even before the mic is granted, and even
   * after a fallback to the browser voice. */
  const [liveConfigured, setLiveConfigured] = useState(false);

  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  const talkActiveRef = useRef(false);
  const liveSessionRef = useRef<GenieLiveSession | null>(null);
  /** Which Talk engine is in use: "live" while a Live session is being
   * attempted or is running, "browser" after a Live fallback. The
   * mic-circle retry follows it — Live retries the Live session,
   * browser restarts recognition. */
  const talkEngineRef = useRef<"live" | "browser" | null>(null);
  /** Stop function for a cloud-TTS playback in progress. */
  const cloudAudioStopRef = useRef<(() => void) | null>(null);
  /** Accumulated Live transcripts for the current turn — flushed to the
   * transcript as messages when the model finishes the turn (or on End). */
  const liveUserTextRef = useRef("");
  const liveModelTextRef = useRef("");
  /** Last snapshot pushed to the Live session, so progress refreshes
   * only push when the data actually changed. */
  const lastSnapshotRef = useRef("");
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakTokenRef = useRef(0);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finalRef = useRef("");
  const interimRef = useRef("");
  const heardRef = useRef(false);
  const finalizingRef = useRef(false);
  const speakingRef = useRef(false);
  const micDeniedRef = useRef(false);
  const langUnsupportedRef = useRef(false);
  const errCountRef = useRef(0);
  /** The no-voice note is sticky: it must survive the listening resume
   * that follows a text-only reply, and clear only on the next finished
   * turn, entering Talk, or End. (Without this, startListening cleared
   * it the moment it was set and the user never saw it.) */
  const stickyNoteRef = useRef(false);
  const idRef = useRef(1);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Warm the TTS voice list (client-only; keeps the server prerender
  // and the first client render in agreement).
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      const onVoices = () => window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener("voiceschanged", onVoices);
      return () => window.speechSynthesis.removeEventListener("voiceschanged", onVoices);
    }
    return undefined;
  }, []);

  // Progress changed mid-conversation (Live Talk): push the new
  // snapshot into the session — only when the data actually changed,
  // so a re-render never spams the model.
  useEffect(() => {
    const live = liveSessionRef.current;
    if (!live || !talkActiveRef.current) return;
    const snapshot = buildLiveSnapshot(ctx);
    if (snapshot !== lastSnapshotRef.current) {
      lastSnapshotRef.current = snapshot;
      live.pushSnapshot(snapshot);
    }
  }, [ctx]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [talkMessages, thinking, liveTranscript]);

  // Stop everything on unmount.
  useEffect(() => () => stopAll(), []); // eslint-disable-line react-hooks/exhaustive-deps

  /** The greeting is the only message that ever appears without a
   * spoken turn — a fresh one seeds every panel open and every return
   * to the idle screen. It is in-memory only, like everything else. */
  function seedGreeting() {
    setTalkMessages([
      { id: idRef.current++, role: "genie", text: greetingFor(ctxRef.current), greeting: true },
    ]);
  }

  function pushMsg(role: Msg["role"], text: string, greeting = false, q?: string) {
    const id = idRef.current++;
    const msg = { id, role, text, greeting, q };
    // Ephemeral: Talk turns go to the memory-only list only. Nothing
    // in this component is ever written to a persisted store.
    setTalkMessages((prev) => [...prev.slice(-(MAX_MESSAGES - 1)), msg]);
    return id;
  }

  /** Flush accumulated Live transcripts into the transcript as messages
   * (user turn first, then Genie's spoken reply). No-op in browser
   * Talk mode, where turns already push messages directly. */
  function flushLiveTurn() {
    const user = liveUserTextRef.current.trim();
    const model = liveModelTextRef.current.trim();
    liveUserTextRef.current = "";
    liveModelTextRef.current = "";
    if (user) pushMsg("user", user);
    if (model) pushMsg("genie", model);
  }

  /** Cancel speech AND abort recognition, clear every voice timer. One tap ends all voice. */
  function stopAll() {
    flushLiveTurn();
    liveSessionRef.current?.end();
    liveSessionRef.current = null;
    talkEngineRef.current = null;
    setVoicePath("none");
    setLiveFreeExpanded(false);
    cloudAudioStopRef.current?.();
    cloudAudioStopRef.current = null;
    setListening(false);
    setSpeaking(false);
    setMicDenied(false);
    micDeniedRef.current = false;
    setLangUnsupported(false);
    langUnsupportedRef.current = false;
    setLiveTranscript("");
    setTalkNote(null);
    stickyNoteRef.current = false;
    finalRef.current = "";
    interimRef.current = "";
    heardRef.current = false;
    finalizingRef.current = false;
    speakingRef.current = false;
    errCountRef.current = 0;
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        /* already stopped */
      }
    }
    utteranceRef.current = null;
    speakTokenRef.current++; // invalidate any in-flight chunk chain
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
    for (const ref of [timerRef, speakTimerRef, silenceTimerRef, restartTimerRef]) {
      if (ref.current) {
        clearTimeout(ref.current);
        ref.current = null;
      }
    }
    setThinking(false);
  }

  function scheduleRestart(ms: number) {
    if (restartTimerRef.current) return;
    restartTimerRef.current = setTimeout(() => {
      restartTimerRef.current = null;
      startListening();
    }, ms);
  }

  /**
   * Cloud voice (Gemini TTS, server-side route /api/genie-tts): the
   * fallback when the device has no voice for English. The key never
   * reaches the browser — the route returns audio only. If the cloud
   * voice is also unavailable (no key / 429), say so plainly and tell
   * the user how to add the voice on his phone (iOS Settings >
   * Accessibility > Spoken Content > Voices). When a native voice DOES
   * exist, this is never called.
   */
  function speakViaCloud(text: string, onDone?: () => void, onNoVoice?: () => void) {
    const speakable = toSpeakableChunks(text).join(" ");
    fetch("/api/genie-tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: speakable, lang: "en" }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`tts-${res.status}`);
        const data = (await res.json()) as { audio?: unknown; sampleRate?: unknown };
        if (typeof data?.audio !== "string" || !data.audio) throw new Error("tts-no-audio");
        setSpeaking(true);
        speakingRef.current = true;
        const stop = playPcmAudio(
          data.audio,
          typeof data.sampleRate === "number" ? data.sampleRate : 24000,
          () => {
            setSpeaking(false);
            speakingRef.current = false;
            cloudAudioStopRef.current = null;
            onDone?.();
          },
        );
        if (!stop) {
          setSpeaking(false);
          speakingRef.current = false;
          onDone?.();
          return;
        }
        cloudAudioStopRef.current = stop;
        if (typeof window !== "undefined") {
          (window as unknown as { __GENIE_CLOUD_TTS__?: unknown }).__GENIE_CLOUD_TTS__ = {
            played: true,
            lang: "en",
          };
        }
      })
      .catch(() => {
        stickyNoteRef.current = true;
        setTalkNote("cloudVoiceUnavailable");
        onNoVoice?.();
        onDone?.();
      });
  }

  /**
   * Speak a reply naturally: the spoken version is first made
   * speakable (numbers, %, $ and acronyms expanded into words), then
   * spoken sentence by sentence as separate utterances with a short
   * pause between them, at a slightly slower rate (~0.9). The best
   * voice is picked per utterance (Natural/Enhanced/Premium first).
   * If the device has no voice at all for English, the cloud voice is
   * tried (speakViaCloud — Gemini TTS, server-side); only if that is
   * also unavailable does the panel say so honestly and the reply
   * stays shown as text only. End invalidates the chunk token, so the
   * chain stops cleanly mid-reply.
   */
  function speak(text: string, onDone?: () => void, onNoVoice?: () => void) {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      onDone?.();
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    cloudAudioStopRef.current?.();
    cloudAudioStopRef.current = null;
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    const chunks = toSpeakableChunks(text);
    const token = ++speakTokenRef.current;
    // Voices may still be loading (on iOS getVoices() is often empty
    // at first) — wait for them before deciding the device has none.
    // If End lands while waiting, the token is stale and nothing speaks.
    void getVoicesReady().then((voices) => {
      if (token !== speakTokenRef.current) return; // stopped while waiting
      if (!hasVoiceFor(voices)) {
        // No native English voice — fall back to the cloud voice,
        // never fail silently.
        speakViaCloud(text, onDone, onNoVoice);
        return;
      }
      const rate = 0.9;
      let idx = 0;
      setSpeaking(true);
      speakingRef.current = true;
      const finish = () => {
        if (speakTimerRef.current) {
          clearTimeout(speakTimerRef.current);
          speakTimerRef.current = null;
        }
        setSpeaking(false);
        speakingRef.current = false;
        utteranceRef.current = null;
        onDone?.();
      };
      const speakNext = () => {
        if (token !== speakTokenRef.current) return; // stopped / superseded
        if (idx >= chunks.length) {
          finish();
          return;
        }
        const chunk = chunks[idx++];
        const utter = new SpeechSynthesisUtterance(chunk);
        utter.lang = speechLang();
        const voice = pickVoice(voices);
        if (voice) {
          try {
            utter.voice = voice;
          } catch {
            /* a foreign voice object (e.g. a test stub) is rejected — the
               utterance still speaks in the right language without it */
          }
        }
        utter.rate = rate;
        utter.pitch = 1;
        utteranceRef.current = utter;
        const startedAt = Date.now();
        let done = false;
        const next = () => {
          if (done) return;
          done = true;
          if (speakTimerRef.current) {
            clearTimeout(speakTimerRef.current);
            speakTimerRef.current = null;
          }
          // Short pause between sentences, then the next chunk.
          speakTimerRef.current = setTimeout(speakNext, 250);
        };
        // Safety timer: if the browser never fires onend (headless, or no
        // voice installed), move on after an estimated duration instead of
        // hanging the Talk loop. An onend/onerror within half a second of
        // starting is ignored as spurious.
        const estimateMs = Math.min(30000, Math.max(2000, (chunk.length / 12) * 1000));
        speakTimerRef.current = setTimeout(next, estimateMs);
        utter.onend = () => {
          if (Date.now() - startedAt < 500) return;
          next();
        };
        utter.onerror = () => {
          if (Date.now() - startedAt < 500) return;
          next();
        };
        try {
          window.speechSynthesis.speak(utter);
        } catch {
          next();
        }
      };
      speakNext();
    });
  }

  /** Answer a heard question from the app's own data, show it in the
   * session transcript, and speak it (browser-voice path only — Live
   * answers come from the model). */
  function answer(text: string, speakReply: boolean) {
    const currentCtx = ctxRef.current;
    setThinking(true);
    timerRef.current = setTimeout(() => {
      const { text: reply } = answerQuestion(text, currentCtx);
      setThinking(false);
      finalizingRef.current = false;
      setTalkNote(null); // any stale voice note is done once the reply lands
      pushMsg("genie", reply, false, text);
      if (speakReply) {
        speak(reply, () => {
          // Talk loop: once the reply finishes, listen for the next turn.
          if (talkActiveRef.current) startListening();
        });
      }
    }, 450);
  }

  /** Start one listening pass in Talk mode. Recognition is paused while Genie speaks. */
  function startListening() {
    if (!talkActiveRef.current) return;
    if (recognitionRef.current) return;
    if (micDeniedRef.current) return;
    if (langUnsupportedRef.current) return;
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      // No voice path at all: Live already failed, and the browser
      // can't listen either. Say so plainly — there is no typing
      // fallback.
      setVoicePath("none");
      setTalkUnsupported(true);
      setTalkNote("unsupported");
      return;
    }
    const rec: RecognitionLike = new Ctor();
    rec.lang = speechLang();
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;
    setListening(true);
    // A sticky note (no voice for English) survives the resume;
    // a transient note (e.g. the retry note) clears once listening is
    // live again.
    if (!stickyNoteRef.current) setTalkNote(null);
    rec.onresult = (e) => {
      let newFinal = "";
      let newInterim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        const transcript = r[0]?.transcript ?? "";
        if (!transcript) continue;
        if (r[0]?.isFinal) newFinal += transcript;
        else newInterim += transcript;
      }
      if (newFinal) {
        finalRef.current = (finalRef.current + " " + newFinal).trim();
        errCountRef.current = 0;
      }
      if (newInterim) interimRef.current = newInterim;
      if (newFinal || newInterim) {
        heardRef.current = true;
        errCountRef.current = 0;
        setLiveTranscript((finalRef.current + " " + interimRef.current).trim());
        // Reset the silence clock on every bit of speech — the turn ends
        // only after SILENCE_MS with nothing heard.
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(finalizeTurn, SILENCE_MS);
      }
    };
    rec.onerror = (e) => {
      recognitionRef.current = null;
      setListening(false);
      if (e.error === "aborted") return; // our own Stop/End — stay silent
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        micDeniedRef.current = true;
        setMicDenied(true);
        // The mic-denied note always wins over a sticky fallback note
        // (#15): the status line says "Mic denied", so the note must
        // say why instead of claiming Talk is listening again.
        stickyNoteRef.current = false;
        setTalkNote("micDenied");
        return;
      }
      if (e.error === "language-not-supported") {
        langUnsupportedRef.current = true;
        setLangUnsupported(true);
        setTalkNote("langNotSupported");
        return;
      }
      // no-speech / network / audio-capture: keep Talk alive, retry.
      errCountRef.current += 1;
      setTalkNote("retry");
      if (talkActiveRef.current && errCountRef.current < MAX_AUTO_RETRIES) {
        scheduleRestart(1000);
      }
    };
    rec.onend = () => {
      recognitionRef.current = null;
      setListening(false);
      // Chrome ends recognition on its own — restart while Talk is active,
      // unless we are mid-turn (speaking) or finalizing a turn.
      if (
        talkActiveRef.current &&
        !speakingRef.current &&
        !finalizingRef.current &&
        !micDeniedRef.current &&
        !langUnsupportedRef.current
      ) {
        scheduleRestart(RESTART_MS);
      }
    };
    try {
      rec.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setTalkNote("retry");
      if (talkActiveRef.current && errCountRef.current < MAX_AUTO_RETRIES) {
        scheduleRestart(1000);
      }
    }
  }

  /** Silence ended the user's turn: send what was heard to Genie. */
  function finalizeTurn() {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    const q = (finalRef.current + " " + interimRef.current).trim();
    finalRef.current = "";
    interimRef.current = "";
    heardRef.current = false;
    setLiveTranscript("");
    setTalkNote(null); // a finished turn clears any stale voice note
    stickyNoteRef.current = false;
    if (!q) {
      // Silence with no speech: just keep listening.
      if (talkActiveRef.current && !speakingRef.current) startListening();
      return;
    }
    if (!talkActiveRef.current) return;
    finalizingRef.current = true;
    // Stop recognition before Genie speaks — it must not hear its own voice.
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        /* already stopped */
      }
    }
    setListening(false);
    pushMsg("user", q);
    answer(q, true);
  }

  /** Mint a Live token from the server route. The engine maps the
   * machine-readable error to its failure kinds. The key never
   * reaches the browser — the route returns a token only. */
  async function fetchLiveToken(): Promise<{ token?: string; error?: string }> {
    try {
      const res = await fetch("/api/genie-live-token", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      if (!res.ok) {
        if (res.status === 503) return { error: "no-key" };
        if (res.status === 429) return { error: "rate-limited" };
        return { error: "unavailable" };
      }
      const data = (await res.json()) as { token?: unknown };
      if (typeof data?.token !== "string" || !data.token) return { error: "unavailable" };
      return { token: data.token };
    } catch {
      return { error: "unavailable" };
    }
  }

  /** Live session failed (or the key isn't set up): say so plainly
   * and fall back to the browser voice — never a silent downgrade. If
   * the browser can't listen either, Talk says that plainly instead:
   * there is no typing fallback. */
  function handleLiveFailure(kind: LiveFailureKind) {
    liveSessionRef.current = null;
    // A failed session is not listening and not speaking — clear both,
    // or the pulsing circle keeps claiming it is live while the status
    // line says otherwise (#15).
    setListening(false);
    setSpeaking(false);
    if (kind === "mic-denied") {
      micDeniedRef.current = true;
      setMicDenied(true);
      // The mic-denied note always wins over any sticky fallback note:
      // the status line says "Mic denied", so the note must say why,
      // not "Talk is using your browser's voice instead" (#15).
      stickyNoteRef.current = false;
      setTalkNote("micDenied");
      return; // talkEngineRef stays "live" — the circle retries Live
    }
    if (kind === "unsupported") {
      talkEngineRef.current = null;
      setTalkUnsupported(true);
      setTalkNote("unsupported");
      return;
    }
    talkEngineRef.current = "browser";
    setVoicePath("browser");
    const noteKey =
      kind === "no-key"
        ? "fallbackNoKey"
        : kind === "rate-limited"
          ? "fallbackRateLimited"
          : "fallbackFailed";
    // The fallback notice must survive startListening() below (which
    // clears transient notes) — like the no-voice note, it is sticky
    // until the next finished turn. Without this the user never sees
    // why Talk is on the browser voice.
    stickyNoteRef.current = true;
    setTalkNote(noteKey);
    if (getRecognitionCtor()) {
      startListening();
    } else {
      // Live failed and the browser can't listen either — no voice
      // path at all. Say so plainly; there is no typing fallback.
      setVoicePath("none");
      setTalkUnsupported(true);
      setTalkNote("unsupported");
    }
  }

  /** Start a Gemini Live Talk session. Failures surface through
   * onFailure -> handleLiveFailure (plain-language fallback). */
  function startLiveTalk() {
    talkEngineRef.current = "live";
    setVoicePath("live");
    const snapshot = buildLiveSnapshot(ctxRef.current);
    lastSnapshotRef.current = snapshot;
    const session = new GenieLiveSession({
      fetchToken: fetchLiveToken,
      systemInstruction: buildLiveSystemInstruction(snapshot),
      tools: liveTools(),
      onToolCall: async (name, args) => {
        if (name !== "getProgressSnapshot") return { error: "unknown_tool" };
        return executeProgressSnapshot(ctxRef.current, args);
      },
      callbacks: {
        onState: (s: LiveVoiceState) => {
          if (s === "listening") {
            setListening(true);
            setSpeaking(false);
          } else if (s === "speaking") {
            setSpeaking(true);
            setListening(false);
          } else {
            setListening(false);
            setSpeaking(false);
          }
        },
        onUserTranscript: (text) => {
          liveUserTextRef.current = text;
          setLiveTranscript(text);
        },
        onModelTranscript: (text) => {
          liveModelTextRef.current = text;
        },
        onTurnComplete: (userText, modelText) => {
          // The turn is done: the accumulated transcripts become
          // transcript messages (user first, then Genie's spoken reply).
          liveUserTextRef.current = userText;
          liveModelTextRef.current = modelText;
          setLiveTranscript("");
          setTalkNote(null);
          flushLiveTurn();
        },
        onFailure: (kind) => {
          if (!talkActiveRef.current) return;
          handleLiveFailure(kind);
        },
        onIdleEnd: () => {
          // ~60 s of silence: the session ended itself. Return to the
          // idle start screen — an open mic bills input, so staying
          // in Talk is not an option.
          endTalk();
        },
      },
    });
    liveSessionRef.current = session;
    void session.start();
  }

  /** Check whether Live is configured (GET mints no token) so the
   * free-tier note can show on the idle screen too. Setting state
   * here is harmless even if the panel closes mid-flight — the note
   * only renders inside the open panel. */
  function refreshLiveConfigured() {
    fetch("/api/genie-live-token", { method: "GET" })
      .then((r) => r.json())
      .then((d) => setLiveConfigured((d as { configured?: unknown }).configured === true))
      .catch(() => undefined);
  }

  function enterTalk() {
    if (talkActiveRef.current) return;
    talkActiveRef.current = true;
    setTalkActive(true);
    setTalkNote(null);
    stickyNoteRef.current = false;
    setTalkUnsupported(false);
    micDeniedRef.current = false;
    setMicDenied(false);
    langUnsupportedRef.current = false;
    setLangUnsupported(false);
    errCountRef.current = 0;
    liveUserTextRef.current = "";
    liveModelTextRef.current = "";
    setLiveTranscript("");
    refreshLiveConfigured();
    // Live first (Gemini, free tier). If the key isn't set up, the
    // free tier is busy, or the session fails, Talk falls back to the
    // browser voice and says so plainly — never a silent downgrade.
    startLiveTalk();
  }

  function endTalk() {
    stopAll();
    talkActiveRef.current = false;
    setTalkActive(false);
    // Talk is ephemeral: discard the session's transcripts at once.
    // Nothing from this Talk session reaches any persisted store —
    // there is none.
    setTalkMessages([]);
    seedGreeting();
  }

  function openPanel() {
    setOpen(true);
    setMinimized(false);
    // Every panel open starts fresh: the greeting only, no prior
    // conversation.
    setTalkMessages([]);
    seedGreeting();
    setTalkActive(false);
    talkActiveRef.current = false;
    refreshLiveConfigured();
  }

  useEffect(() => {
    if (disabled && open) closePanel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled]);

  function closePanel() {
    stopAll();
    talkActiveRef.current = false;
    setTalkActive(false);
    // Talk is ephemeral: closing the panel discards any Talk transcripts.
    setTalkMessages([]);
    setOpen(false);
  }

  // When the mic is denied, or the device cannot recognise English,
  // the status must say so — it used to keep saying "Listening…"
  // while the red banner said otherwise.
  const talkNoteText = talkNote ? TALK_NOTE_TEXT[talkNote] : "";
  // One status, one source of truth (#15): "Listening…" only while the
  // recogniser / Live session is actually listening. Before it starts
  // (or between retries) the panel says "Connecting to voice…" instead
  // of claiming to listen while the mic is still being set up — the old
  // default made the panel say "Listening… · English" at the same time
  // as the red "Microphone access was denied" note.
  const talkStatus = talkUnsupported
    ? talkNoteText
    : micDenied
      ? "Mic denied — not listening"
      : langUnsupported
        ? "Can't listen in English"
        : thinking
          ? UI_STRINGS.thinking
          : speaking
            ? "Speaking… · English"
            : listening
              ? "Listening… · English"
              : "Connecting to voice…";

  return (
    <>
      {!open && (
        <button
          type="button"
          className="genie-fab no-print"
          onClick={disabled ? undefined : openPanel}
          disabled={disabled}
          aria-label={disabled ? "Genie unavailable while mock is paused" : UI_STRINGS.ask}
          data-testid="genie-fab"
          title={disabled ? "Genie is unavailable while your timed mock is paused" : undefined}
        >
          <GenieLamp />
          <span>{disabled ? "Genie paused" : UI_STRINGS.ask}</span>
        </button>
      )}

      {open && (
        <section
          className={`genie-panel no-print ${minimized ? "genie-minimized" : ""}`}
          role="dialog"
          aria-label={UI_STRINGS.title}
          data-testid="genie-panel"
        >
          <div className="genie-header">
            <span className="genie-header-title">
              <GenieLamp /> {UI_STRINGS.title}
              {talkActive && <span className="badge bg-danger ms-2">Talk</span>}
            </span>
            <span className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setMinimized((m) => !m)}
                aria-label={UI_STRINGS.minimize}
                data-testid="genie-minimize"
              >
                {minimized ? "▢" : "—"}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={closePanel}
                aria-label={UI_STRINGS.close}
                data-testid="genie-close"
              >
                ✕
              </button>
            </span>
          </div>

          {!minimized && (
            <>
              {liveConfigured && (
                <div className="genie-live-note" data-testid="genie-live-free-note">
                  {FREE_TIER_NOTE}{" "}
                  <button
                    type="button"
                    className="genie-live-more"
                    onClick={() => setLiveFreeExpanded((v) => !v)}
                    aria-expanded={liveFreeExpanded}
                    data-testid="genie-live-free-more"
                  >
                    {FREE_TIER_MORE}
                  </button>
                  {liveFreeExpanded && (
                    <div className="genie-live-details">{FREE_TIER_DETAILS}</div>
                  )}
                </div>
              )}

              {!talkActive && (
                <div className="genie-talk-start">
                  <button
                    type="button"
                    className="btn btn-success genie-start-talk"
                    onClick={enterTalk}
                    data-testid="genie-start-talk"
                  >
                    🎙️ Tap to start talking
                  </button>
                  <div className="genie-ephemeral-note" data-testid="genie-ephemeral-note">
                    Talk is private to this session — nothing you say here is saved.
                  </div>
                </div>
              )}

              {talkActive && (
                <div className="genie-talk-status" data-testid="genie-talk-status">
                  <div className="genie-voice-path" data-testid="genie-voice-path">
                    {voicePath === "live"
                      ? "Live voice (Gemini)"
                      : voicePath === "browser"
                        ? "Browser voice"
                        : "No voice active"}
                  </div>
                  <button
                    type="button"
                    className={`genie-listen-circle ${listening ? "genie-listening-on" : speaking ? "genie-speaking-on" : micDenied ? "genie-mic-denied" : ""}`}
                    onClick={() => {
                      if (speaking) return;
                      if (micDeniedRef.current || langUnsupportedRef.current) {
                        // Tapping the circle retries the mic: clear the
                        // denied / unsupported flags and start listening
                        // again. If the browser still refuses, onerror
                        // fires and the state comes back with its note.
                        // In Live mode the retry re-starts the Live
                        // session; after a Live fallback it restarts
                        // browser recognition.
                        micDeniedRef.current = false;
                        setMicDenied(false);
                        langUnsupportedRef.current = false;
                        setLangUnsupported(false);
                        errCountRef.current = 0;
                        if (talkEngineRef.current === "live") {
                          startLiveTalk();
                        } else {
                          startListening();
                        }
                        return;
                      }
                      if (talkEngineRef.current === "live") {
                        if (!liveSessionRef.current) startLiveTalk();
                        return;
                      }
                      if (!listening) startListening();
                    }}
                    aria-label={talkStatus}
                    data-testid="genie-listen-circle"
                  >
                    🎙️
                  </button>
                  <div className="genie-talk-state">{talkStatus}</div>
                  <div className="genie-transcript" data-testid="genie-transcript">
                    {liveTranscript ? `“${liveTranscript}”` : " "}
                  </div>
                  {talkNoteText && (
                    <div className="genie-talk-note" data-testid="genie-talk-note">
                      {talkNoteText}
                    </div>
                  )}
                </div>
              )}

              {/* The session transcript: in-memory only, discarded on
                  End, idle auto-end, or panel close. */}
              <div className="genie-messages" data-testid="genie-messages">
                {talkMessages.map((m) => (
                  <div key={m.id} className={`genie-msg ${m.role === "user" ? "genie-msg-user" : "genie-msg-genie"}`}>
                    <div className="genie-msg-text">{m.text}</div>
                  </div>
                ))}
                {thinking && (
                  <div className="genie-msg genie-msg-genie" data-testid="genie-thinking">
                    <div className="genie-msg-text">
                      <span className="genie-dots">
                        <span>.</span>
                        <span>.</span>
                        <span>.</span>
                      </span>{" "}
                      {UI_STRINGS.thinking}
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {talkActive && (
                <button
                  type="button"
                  className="btn btn-danger w-100 genie-end"
                  onClick={endTalk}
                  data-testid="genie-end"
                >
                  ■ End call
                </button>
              )}
            </>
          )}
        </section>
      )}
    </>
  );
}
