"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Captions,
  CaptionsOff,
  CheckCircle2,
  Keyboard,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import {
  decisionLabel,
  interviewTypeLabel,
  type InterviewLedger,
} from "@/lib/interview/schemas";
import type { FullInterviewSession } from "@/lib/interview/store";
import { computeDeliveryMetrics, formatDuration } from "@/lib/interview/telemetry";

type RoomPhase =
  | "initializing"
  | "speaking"
  | "listening"
  | "processing"
  | "paused"
  | "wrapping_up"
  | "error";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const VOICE_PREFS_KEY = "quizzer_interview_voice";

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function splitIntoSentences(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  return parts ? parts.map((p) => p.trim()).filter(Boolean) : [cleaned];
}

interface InterviewRoomProps {
  initialSession: FullInterviewSession;
  whisperAvailable: boolean;
}

export function InterviewRoom({ initialSession, whisperAvailable }: InterviewRoomProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<RoomPhase>("initializing");
  const [ledger, setLedger] = useState<InterviewLedger>(initialSession.ledger);
  const [turns, setTurns] = useState(initialSession.turns);

  const [captionsOn, setCaptionsOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [useTyping, setUseTyping] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [recognitionStatus, setRecognitionStatus] = useState<
    "idle" | "active" | "no_speech" | "error"
  >("idle");
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const speechSupported = useSyncExternalStore(
    () => () => undefined,
    () => Boolean(getSpeechRecognitionCtor()),
    () => true,
  );
  const [useWhisper, setUseWhisper] = useState(false);
  const [whisperRecording, setWhisperRecording] = useState(false);
  const [whisperTranscribing, setWhisperTranscribing] = useState(false);

  const [elapsedSec, setElapsedSec] = useState(() => {
    const started = new Date(initialSession.createdAt).getTime();
    return Math.max(0, Math.floor((Date.now() - started) / 1000));
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [ampLevel, setAmpLevel] = useState(0);
  const reducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const [started, setStarted] = useState(false);
  const [lastWrapUp, setLastWrapUp] = useState(false);
  const [reportStep, setReportStep] = useState("Reviewing complete transcript…");

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const phaseRef = useRef<RoomPhase>(phase);
  const mutedRef = useRef(muted);
  const useTypingRef = useRef(useTyping);
  const useWhisperRef = useRef(useWhisper);
  const answerStartedAtRef = useRef<number | null>(null);
  const finalTranscriptRef = useRef("");
  const interimTranscriptRef = useRef("");
  const speakSessionIdRef = useRef(0);
  const voicePrefsRef = useRef<{ voiceURI: string; rate: number }>({ voiceURI: "", rate: 1 });
  const typedInputRef = useRef<HTMLTextAreaElement | null>(null);

  const updatePhase = useCallback((next: RoomPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const updateMuted = useCallback((next: boolean) => {
    mutedRef.current = next;
    setMuted(next);
  }, []);

  const updateUseTyping = useCallback((next: boolean) => {
    useTypingRef.current = next;
    setUseTyping(next);
  }, []);

  const updateUseWhisper = useCallback((next: boolean) => {
    useWhisperRef.current = next;
    setUseWhisper(next);
  }, []);

  const clearTranscript = useCallback(() => {
    finalTranscriptRef.current = "";
    interimTranscriptRef.current = "";
    setLiveTranscript("");
    setInterimTranscript("");
  }, []);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    useTypingRef.current = useTyping;
  }, [useTyping]);

  useEffect(() => {
    useWhisperRef.current = useWhisper;
  }, [useWhisper]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3400);
  }, []);

  const latestInterviewerTurn = useMemo(() => {
    for (let i = turns.length - 1; i >= 0; i--) {
      if (turns[i].speaker === "interviewer") return turns[i];
    }
    return null;
  }, [turns]);

  const candidateAnswerCount = useMemo(
    () => turns.filter((t) => t.speaker === "candidate").length,
    [turns],
  );

  // Read saved voice preferences on client mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(VOICE_PREFS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { voiceURI?: string; rate?: number };
        voicePrefsRef.current = {
          voiceURI: parsed.voiceURI ?? "",
          rate: typeof parsed.rate === "number" ? Math.max(0.85, Math.min(1.2, parsed.rate)) : 1,
        };
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Elapsed timer
  useEffect(() => {
    if (!started || phase === "paused" || phase === "wrapping_up") return;
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [started, phase]);

  // Clean up audio hardware on unmount
  const stopMicMeter = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (micStreamRef.current) {
      for (const track of micStreamRef.current.getTracks()) track.stop();
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setAmpLevel(0);
  }, []);

  const stopSpeechRecognition = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onend = null;
      rec.onresult = null;
      rec.onerror = null;
      try {
        rec.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
    }
  }, []);

  const cancelSpeaking = useCallback(() => {
    speakSessionIdRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelSpeaking();
      stopSpeechRecognition();
      stopMicMeter();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
    };
  }, [cancelSpeaking, stopSpeechRecognition, stopMicMeter]);

  // Start Web Audio AnalyserNode for genuine microphone amplitude visualization
  const startMicMeter = useCallback(async () => {
    if (reducedMotion || typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      return;
    }
    if (analyserRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);
      analyserRef.current = analyser;

      const buffer = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!analyserRef.current) return;
        if (phaseRef.current === "listening" && !mutedRef.current) {
          analyserRef.current.getByteTimeDomainData(buffer);
          let sum = 0;
          for (let i = 0; i < buffer.length; i++) {
            const v = (buffer[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / buffer.length);
          setAmpLevel(Math.min(1, rms * 3.8));
        } else {
          setAmpLevel(0);
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Mic permission denied or unavailable; speech recognition handler reports error cleanly
    }
  }, [reducedMotion]);

  const startListening = useCallback(
    (overrides?: { useTyping?: boolean; useWhisper?: boolean; muted?: boolean }) => {
      cancelSpeaking();
      setErrorMsg(null);
      setRecognitionError(null);
      if (!answerStartedAtRef.current) {
        answerStartedAtRef.current = Date.now();
      }

      const effectiveTyping = overrides?.useTyping ?? useTypingRef.current;
      const effectiveWhisper = overrides?.useWhisper ?? useWhisperRef.current;
      const effectiveMuted = overrides?.muted ?? mutedRef.current;

      if (overrides?.useTyping !== undefined) useTypingRef.current = overrides.useTyping;
      if (overrides?.useWhisper !== undefined) useWhisperRef.current = overrides.useWhisper;
      if (overrides?.muted !== undefined) mutedRef.current = overrides.muted;

      updatePhase("listening");

      if (effectiveTyping) {
        stopSpeechRecognition();
        setRecognitionStatus("idle");
        setTimeout(() => typedInputRef.current?.focus(), 40);
        return;
      }

      if (effectiveMuted) {
        stopSpeechRecognition();
        setRecognitionStatus("idle");
        return;
      }

      if (effectiveWhisper && whisperAvailable) {
        stopSpeechRecognition();
        setRecognitionStatus("idle");
        void startMicMeter();
        return;
      }

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        updateUseTyping(true);
        setRecognitionStatus("error");
        setRecognitionError(
          "Speech recognition is not supported in this browser. Switched to typing.",
        );
        showToast("Speech recognition is not supported here. Switched to typing.");
        setTimeout(() => typedInputRef.current?.focus(), 40);
        return;
      }

      void startMicMeter();
      stopSpeechRecognition();

      let fatalError = false;

      const startInstance = () => {
        if (
          phaseRef.current !== "listening" ||
          mutedRef.current ||
          useTypingRef.current ||
          useWhisperRef.current
        ) {
          return;
        }
        const rec = new Ctor();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onresult = (event) => {
          let interim = "";
          let finalized = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            if (result.isFinal) {
              finalized += `${result[0].transcript} `;
            } else {
              interim += result[0].transcript;
            }
          }
          if (finalized) {
            finalTranscriptRef.current = `${finalTranscriptRef.current} ${finalized}`.trim();
            setLiveTranscript(finalTranscriptRef.current);
          }
          const trimmedInterim = interim.trim();
          interimTranscriptRef.current = trimmedInterim;
          setInterimTranscript(trimmedInterim);
          if (finalized || trimmedInterim) {
            setRecognitionStatus("active");
            setRecognitionError(null);
          }
        };

        rec.onerror = (event) => {
          if (event.error === "aborted") return;
          if (event.error === "no-speech") {
            if (!finalTranscriptRef.current && !interimTranscriptRef.current) {
              setRecognitionStatus("no_speech");
            }
            return;
          }
          if (event.error === "not-allowed" || event.error === "service-not-allowed") {
            fatalError = true;
            setRecognitionStatus("error");
            setErrorMsg(
              "Microphone access was blocked. Allow microphone permissions in your browser or switch to typing below.",
            );
            updateUseTyping(true);
            stopSpeechRecognition();
            stopMicMeter();
            return;
          }
          if (event.error === "network" || event.error === "audio-capture") {
            fatalError = true;
            setRecognitionStatus("error");
            const msg =
              event.error === "network"
                ? whisperAvailable
                  ? "Browser speech recognition hit a network error. Switch to Whisper STT or type your answer below."
                  : "Browser speech recognition hit a network error. Check your connection or switch to typing below."
                : "No working microphone was detected. Check your input device or switch to typing below.";
            setRecognitionError(msg);
            showToast(msg);
            return;
          }
          setRecognitionStatus("error");
          setRecognitionError(
            "Speech recognition hiccupped. Keep speaking, retry, or switch to typing below.",
          );
          showToast("Speech recognition hiccupped. You can keep speaking or type your answer.");
        };

        rec.onend = () => {
          // Automatically restart across browser recognition timeouts while still listening
          if (
            !fatalError &&
            phaseRef.current === "listening" &&
            !mutedRef.current &&
            !useTypingRef.current &&
            !useWhisperRef.current
          ) {
            if (restartTimerRef.current !== null) {
              window.clearTimeout(restartTimerRef.current);
            }
            restartTimerRef.current = window.setTimeout(() => {
              restartTimerRef.current = null;
              if (
                !fatalError &&
                phaseRef.current === "listening" &&
                !mutedRef.current &&
                !useTypingRef.current &&
                !useWhisperRef.current
              ) {
                startInstance();
              }
            }, 180);
          }
        };

        recognitionRef.current = rec;
        try {
          rec.start();
          setRecognitionStatus((cur) => (cur === "no_speech" ? cur : "active"));
        } catch {
          fatalError = true;
          setRecognitionStatus("error");
          setRecognitionError(
            whisperAvailable
              ? "Could not start browser speech recognition. Try Resume listening, switch to Whisper STT, or type your answer."
              : "Could not start browser speech recognition. Try Resume listening or switch to typing below.",
          );
        }
      };

      startInstance();
    },
    [
      cancelSpeaking,
      showToast,
      startMicMeter,
      stopMicMeter,
      stopSpeechRecognition,
      updatePhase,
      updateUseTyping,
      whisperAvailable,
    ],
  );

  const speakPrompt = useCallback(
    (text: string, autoListenAfter = true) => {
      cancelSpeaking();
      stopSpeechRecognition();
      setErrorMsg(null);

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setCaptionsOn(true);
        if (autoListenAfter) startListening();
        else updatePhase("paused");
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();
      const sessionToken = ++speakSessionIdRef.current;
      const sentences = splitIntoSentences(text);
      if (sentences.length === 0) {
        if (autoListenAfter) startListening();
        return;
      }

      updatePhase("speaking");
      const voices = synth.getVoices();
      const chosenVoice = voices.find((v) => v.voiceURI === voicePrefsRef.current.voiceURI);

      const speakIndex = (idx: number) => {
        if (speakSessionIdRef.current !== sessionToken) return;
        if (idx >= sentences.length) {
          if (autoListenAfter && !lastWrapUp) {
            clearTranscript();
            answerStartedAtRef.current = Date.now();
            startListening();
          } else {
            updatePhase("paused");
          }
          return;
        }

        const u = new SpeechSynthesisUtterance(sentences[idx]);
        if (chosenVoice) u.voice = chosenVoice;
        u.rate = voicePrefsRef.current.rate;
        u.onend = () => speakIndex(idx + 1);
        u.onerror = () => {
          if (speakSessionIdRef.current !== sessionToken) return;
          if (autoListenAfter) startListening();
          else updatePhase("paused");
        };
        synth.speak(u);
      };

      speakIndex(0);
    },
    [cancelSpeaking, clearTranscript, lastWrapUp, startListening, stopSpeechRecognition, updatePhase],
  );

  // Subtle calm visual pulse while AI speaks (disabled under prefers-reduced-motion)
  useEffect(() => {
    if (phase !== "speaking" || reducedMotion) return;
    let frame = 0;
    let running = true;
    const step = () => {
      if (!running) return;
      frame += 0.08;
      setAmpLevel(0.28 + Math.abs(Math.sin(frame)) * 0.32);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      setAmpLevel(0);
    };
  }, [phase, reducedMotion]);

  const handleBegin = () => {
    setStarted(true);
    if (latestInterviewerTurn) {
      speakPrompt(latestInterviewerTurn.text, latestInterviewerTurn.decision !== "wrap_up");
    } else {
      startListening();
    }
  };

  const generateReport = useCallback(async () => {
    cancelSpeaking();
    stopSpeechRecognition();
    stopMicMeter();
    setPauseModalOpen(false);
    setErrorMsg(null);
    updatePhase("wrapping_up");
    setReportStep("Reviewing your complete transcript and delivery pacing…");

    const stepTimer = window.setTimeout(() => {
      setReportStep("Scoring the 6-criteria rubric and linking weak topics to Quizzer notes…");
    }, 2800);

    try {
      const res = await fetch("/api/interview/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: initialSession.id }),
      });
      window.clearTimeout(stepTimer);
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        updatePhase("error");
        setErrorMsg(data.error ?? "Could not generate report right now. Try again.");
        return;
      }
      router.push(`/interview/report/${initialSession.id}`);
    } catch {
      window.clearTimeout(stepTimer);
      updatePhase("error");
      setErrorMsg("Network error while generating the report. Please retry.");
    }
  }, [cancelSpeaking, initialSession.id, router, stopMicMeter, stopSpeechRecognition, updatePhase]);

  const submitAnswer = useCallback(
    async (explicitText?: string) => {
      const rawAnswer = (
        explicitText ??
        (useTypingRef.current
          ? typedAnswer
          : `${finalTranscriptRef.current} ${interimTranscriptRef.current}`)
      ).trim();

      if (!rawAnswer) {
        showToast(
          recognitionError ??
            (mutedRef.current
              ? "Unmute your microphone or switch to typing before sending."
              : "No speech captured yet. Speak into your mic or switch to typing."),
        );
        return;
      }

      cancelSpeaking();
      stopSpeechRecognition();
      setErrorMsg(null);
      setRecognitionError(null);
      updatePhase("processing");

      const durationSec = answerStartedAtRef.current
        ? Math.max(1, (Date.now() - answerStartedAtRef.current) / 1000)
        : 0;
      const metrics = computeDeliveryMetrics(rawAnswer, durationSec);

      try {
        const res = await fetch("/api/interview/turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: initialSession.id,
            answerText: rawAnswer,
            metrics,
            elapsedSec,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          spokenPrompt?: string;
          decision?: string;
          topic?: string;
          ledger?: InterviewLedger;
          candidateTurnIndex?: number;
          interviewerTurnIndex?: number;
          error?: string;
        };
        if (!res.ok || !data.spokenPrompt || !data.ledger) {
          updatePhase("error");
          setErrorMsg(data.error ?? "Could not reach the interviewer. Your answer is kept below.");
          if (!useTypingRef.current) {
            setTypedAnswer(rawAnswer);
            updateUseTyping(true);
          }
          return;
        }

        clearTranscript();
        setTypedAnswer("");
        answerStartedAtRef.current = null;
        setLedger(data.ledger);
        setTurns((prev) => [
          ...prev,
          {
            index: data.candidateTurnIndex ?? prev.length,
            speaker: "candidate",
            text: rawAnswer,
            decision: null,
            topic: ledger.currentTopic,
            durationSec: metrics.durationSec,
            wpm: metrics.wpm,
            fillerCounts: metrics.fillerCounts,
            createdAt: new Date().toISOString(),
          },
          {
            index: data.interviewerTurnIndex ?? prev.length + 1,
            speaker: "interviewer",
            text: data.spokenPrompt!,
            decision: data.decision ?? null,
            topic: data.topic ?? data.ledger!.currentTopic,
            durationSec: null,
            wpm: null,
            fillerCounts: null,
            createdAt: new Date().toISOString(),
          },
        ]);

        const isWrapUp = data.decision === "wrap_up";
        setLastWrapUp(isWrapUp);
        speakPrompt(data.spokenPrompt, !isWrapUp);
      } catch {
        updatePhase("error");
        setErrorMsg("Network error while sending your answer. You can retry below.");
        if (!useTypingRef.current) {
          setTypedAnswer(rawAnswer);
          updateUseTyping(true);
        }
      }
    },
    [
      cancelSpeaking,
      clearTranscript,
      elapsedSec,
      initialSession.id,
      ledger.currentTopic,
      recognitionError,
      showToast,
      speakPrompt,
      stopSpeechRecognition,
      typedAnswer,
      updatePhase,
      updateUseTyping,
    ],
  );

  const toggleWhisperRecording = async () => {
    if (whisperRecording) {
      recorderRef.current?.stop();
      setWhisperRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        for (const track of stream.getTracks()) track.stop();
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (blob.size < 800) return;
        setWhisperTranscribing(true);
        try {
          const form = new FormData();
          form.append("audio", blob, "answer.webm");
          const res = await fetch("/api/interview/transcribe", { method: "POST", body: form });
          const data = (await res.json().catch(() => ({}))) as {
            text?: string;
            fallback?: boolean;
            error?: string;
          };
          if (!res.ok || data.fallback) {
            updateUseWhisper(false);
            showToast(data.error ?? "Switched back to browser speech recognition.");
            startListening({ useWhisper: false, useTyping: false });
            return;
          }
          if (data.text) {
            finalTranscriptRef.current = `${finalTranscriptRef.current} ${data.text}`.trim();
            setLiveTranscript(finalTranscriptRef.current);
          }
        } catch {
          updateUseWhisper(false);
          showToast("Whisper unavailable right now. Switched back to browser speech.");
          startListening({ useWhisper: false, useTyping: false });
        } finally {
          setWhisperTranscribing(false);
        }
      };
      if (!answerStartedAtRef.current) answerStartedAtRef.current = Date.now();
      recorder.start();
      setWhisperRecording(true);
      updatePhase("listening");
    } catch {
      updateUseWhisper(false);
      setErrorMsg("Microphone permission denied. Allow mic access or switch to typing.");
      updateUseTyping(true);
    }
  };

  const toggleMute = () => {
    const next = !mutedRef.current;
    updateMuted(next);
    if (next) {
      stopSpeechRecognition();
      setRecognitionStatus("idle");
      showToast("Microphone muted.");
    } else if (phaseRef.current === "listening") {
      startListening({ muted: false });
    }
  };

  const repeatQuestion = useCallback(() => {
    if (!latestInterviewerTurn) return;
    speakPrompt(latestInterviewerTurn.text, latestInterviewerTurn.decision !== "wrap_up");
  }, [latestInterviewerTurn, speakPrompt]);

  // Keyboard shortcuts (ignored while typing inside inputs/textareas)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "INPUT" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (e.key === "Escape") {
        if (pauseModalOpen) {
          setPauseModalOpen(false);
        } else if (phaseRef.current !== "wrapping_up") {
          cancelSpeaking();
          stopSpeechRecognition();
          updatePhase("paused");
          setPauseModalOpen(true);
        }
        return;
      }
      if (inField || pauseModalOpen || !started) return;

      if (e.code === "Space") {
        e.preventDefault();
        if (phaseRef.current === "speaking") {
          cancelSpeaking();
          clearTranscript();
          answerStartedAtRef.current = Date.now();
          startListening();
        } else if (phaseRef.current === "listening" && !useWhisperRef.current) {
          void submitAnswer();
        } else if (phaseRef.current === "paused") {
          startListening();
        }
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        repeatQuestion();
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        setCaptionsOn((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    cancelSpeaking,
    clearTranscript,
    pauseModalOpen,
    repeatQuestion,
    startListening,
    started,
    stopSpeechRecognition,
    submitAnswer,
    updatePhase,
  ]);

  const phaseTitle = (() => {
    if (!started) return "Ready when you are";
    switch (phase) {
      case "initializing":
        return "Setting up audio room";
      case "speaking":
        return "Interviewer is speaking";
      case "listening":
        return muted
          ? "Microphone muted"
          : useWhisper
            ? whisperRecording
              ? "Recording answer (Whisper)…"
              : "Tap record when ready"
            : "Listening to your answer";
      case "processing":
        return "Thinking through your answer…";
      case "paused":
        return lastWrapUp ? "Interview wrapped up" : "Interview paused";
      case "wrapping_up":
        return "Generating your evaluation report";
      case "error":
        return "Connection hiccup";
    }
  })();

  const phaseSubtitle = (() => {
    if (!started) {
      return `Press Start to hear question ${ledger.questionsAsked} aloud. Captions stay off by default for realistic audio-only practice.`;
    }
    switch (phase) {
      case "speaking":
        return "Press Space or click Answer now to jump in.";
      case "listening":
        return useTyping
          ? "Type your response below and send when finished."
          : muted
            ? "Unmute when you are ready to continue speaking."
            : "Speak naturally, then click Done speaking when you finish your thought.";
      case "processing":
        return "Deciding whether to follow up, probe deeper, or move to the next topic.";
      case "paused":
        return lastWrapUp
          ? "All planned questions are complete. Generate your detailed rubric report whenever ready."
          : "Resume listening or end the session to generate your feedback report.";
      case "wrapping_up":
        return reportStep;
      case "error":
        return errorMsg ?? "Please retry your last action.";
      default:
        return "Preparing microphone and voice playback.";
    }
  })();

  const hasCapturedSpeech = Boolean((`${liveTranscript} ${interimTranscript}`).trim());
  const haloScale = reducedMotion ? 1 : 1 + ampLevel * 0.24;
  const ringScale = reducedMotion ? 1 : 1 + ampLevel * 0.1;

  return (
    <div className="iv-room-shell">
      <div className="iv-room-top">
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <Link href="/interview" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Setup
          </Link>
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: "-0.015em",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {initialSession.roleTitle}
            </h1>
            <div className="iv-room-meta tabular">
              <span>{interviewTypeLabel(initialSession.interviewType)}</span>
              <span>
                Q{ledger.questionsAsked} / {ledger.targetQuestions}
              </span>
              <span>{ledger.currentTopic}</span>
              <span>
                {formatDuration(elapsedSec)} / {initialSession.targetMinutes}:00
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={phase === "wrapping_up" || candidateAnswerCount === 0}
          onClick={generateReport}
        >
          <CheckCircle2 size={14} />
          End &amp; report
        </button>
      </div>

      <section className="iv-stage" aria-live="polite">
        <div className="iv-ring-wrap" aria-hidden="true">
          <div
            className="iv-ring-halo"
            data-phase={phase}
            style={{ transform: `scale(${haloScale})` }}
          />
          <div
            className="iv-ring-outer"
            data-phase={phase}
            style={{ transform: `scale(${ringScale})` }}
          />
          <div className="iv-ring-core" data-phase={phase}>
            {phase === "processing" || phase === "wrapping_up" || whisperTranscribing ? (
              <Loader2 size={34} className="iv-spin" />
            ) : phase === "speaking" ? (
              <Volume2 size={34} />
            ) : phase === "error" ? (
              <AlertCircle size={34} />
            ) : phase === "listening" && muted ? (
              <MicOff size={34} />
            ) : phase === "paused" ? (
              <Pause size={34} />
            ) : (
              <Mic size={34} />
            )}
          </div>
        </div>

        <div>
          <h2 className="iv-phase-title">{phaseTitle}</h2>
          <p className="iv-phase-sub">{phaseSubtitle}</p>
        </div>

        {captionsOn && latestInterviewerTurn ? (
          <div className="iv-caption-box">
            <span className="iv-caption-label">
              Interviewer · {decisionLabel(latestInterviewerTurn.decision)}
            </span>
            {latestInterviewerTurn.text}
          </div>
        ) : null}

        {started && phase === "listening" && !useTyping && (useWhisper ? hasCapturedSpeech : !muted) ? (
          <div className="iv-caption-box">
            {hasCapturedSpeech ? (
              <>
                <span className="iv-caption-label">Captured so far</span>
                <span>{liveTranscript}</span>
                {interimTranscript ? (
                  <span style={{ color: "var(--text-subtle)" }}> {interimTranscript}</span>
                ) : null}
              </>
            ) : recognitionStatus === "error" && recognitionError ? (
              <>
                <span className="iv-caption-label" style={{ color: "var(--danger-text)" }}>
                  Speech capture issue
                </span>
                <span>{recognitionError}</span>
              </>
            ) : (
              <>
                <span className="iv-caption-label">Captured so far · 0 words</span>
                <span style={{ color: "var(--text-muted)" }}>
                  {recognitionStatus === "no_speech"
                    ? "No speech detected yet. Check your microphone input, keep speaking, or switch to typing below."
                    : "Waiting for speech… Start speaking and words will appear here."}
                </span>
              </>
            )}
          </div>
        ) : null}

        {errorMsg && phase !== "error" ? (
          <p className="form-message" data-tone="error" style={{ maxWidth: "56ch" }}>
            {errorMsg}
          </p>
        ) : null}

        {!started ? (
          <div className="iv-controls-row">
            <button type="button" className="btn btn-primary" onClick={handleBegin}>
              <Play size={15} />
              {turns.length > 1 ? "Resume audio interview" : "Start audio interview"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCaptionsOn((v) => !v)}
            >
              {captionsOn ? <CaptionsOff size={15} /> : <Captions size={15} />}
              {captionsOn ? "Hide captions" : "Show captions"}
            </button>
          </div>
        ) : phase === "wrapping_up" ? null : lastWrapUp && phase === "paused" ? (
          <div className="iv-controls-row">
            <button type="button" className="btn btn-primary" onClick={generateReport}>
              <CheckCircle2 size={15} />
              Generate detailed report
            </button>
            <button type="button" className="btn btn-secondary" onClick={repeatQuestion}>
              <RotateCcw size={15} />
              Repeat closing
            </button>
          </div>
        ) : (
          <>
            <div className="iv-controls-row">
              {phase === "speaking" ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    cancelSpeaking();
                    clearTranscript();
                    answerStartedAtRef.current = Date.now();
                    startListening();
                  }}
                >
                  <Mic size={15} />
                  Answer now
                </button>
              ) : phase === "listening" && useWhisper ? (
                <>
                  <button
                    type="button"
                    className={whisperRecording ? "btn btn-danger" : "btn btn-secondary"}
                    disabled={whisperTranscribing}
                    onClick={toggleWhisperRecording}
                  >
                    {whisperRecording ? <Square size={14} /> : <Mic size={15} />}
                    {whisperRecording
                      ? "Stop recording"
                      : whisperTranscribing
                        ? "Transcribing…"
                        : "Record clip"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={whisperRecording || whisperTranscribing || !liveTranscript.trim()}
                    onClick={() => void submitAnswer()}
                  >
                    <Send size={14} />
                    Send answer
                  </button>
                </>
              ) : phase === "listening" && !useTyping ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={muted || !hasCapturedSpeech}
                  onClick={() => void submitAnswer()}
                >
                  <Send size={14} />
                  Done speaking
                </button>
              ) : phase === "paused" || phase === "error" ? (
                <button type="button" className="btn btn-primary" onClick={() => startListening()}>
                  <Play size={15} />
                  Resume listening
                </button>
              ) : null}

              <button
                type="button"
                className="btn btn-secondary"
                onClick={toggleMute}
                disabled={phase === "processing"}
              >
                {muted ? <Mic size={15} /> : <MicOff size={15} />}
                {muted ? "Unmute" : "Mute"}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                disabled={!latestInterviewerTurn || phase === "processing"}
                onClick={repeatQuestion}
              >
                <RotateCcw size={15} />
                Repeat
              </button>
            </div>

            <div className="iv-secondary-controls">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setCaptionsOn((v) => !v)}
              >
                {captionsOn ? <CaptionsOff size={14} /> : <Captions size={14} />}
                {captionsOn ? "Hide captions" : "Show captions"}
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  const next = !useTypingRef.current;
                  updateUseTyping(next);
                  if (next) {
                    stopSpeechRecognition();
                    setRecognitionStatus("idle");
                    setTimeout(() => typedInputRef.current?.focus(), 40);
                  } else if (started && phaseRef.current === "listening") {
                    startListening({ useTyping: false });
                  }
                }}
              >
                <Keyboard size={14} />
                {useTyping ? "Use microphone" : "Type answer"}
              </button>

              {whisperAvailable && speechSupported ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    const next = !useWhisperRef.current;
                    updateUseWhisper(next);
                    if (next) {
                      stopSpeechRecognition();
                      updateUseTyping(false);
                      setRecognitionStatus("idle");
                      setRecognitionError(null);
                      showToast("Switched to Groq Whisper push-to-talk.");
                    } else {
                      showToast("Switched to browser speech recognition.");
                      if (started && phaseRef.current === "listening") {
                        startListening({ useWhisper: false, useTyping: false });
                      }
                    }
                  }}
                >
                  {useWhisper ? "Whisper STT: On" : "Use Whisper STT"}
                </button>
              ) : null}

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  cancelSpeaking();
                  stopSpeechRecognition();
                  updatePhase("paused");
                  setPauseModalOpen(true);
                }}
              >
                <Pause size={14} />
                Pause
              </button>
            </div>

            <div className="iv-shortcut-strip" aria-hidden="true">
              <span>
                <span className="kbd-chip">Space</span> Answer / Send
              </span>
              <span>
                <span className="kbd-chip">R</span> Repeat
              </span>
              <span>
                <span className="kbd-chip">C</span> Captions
              </span>
              <span>
                <span className="kbd-chip">Esc</span> Pause
              </span>
            </div>
          </>
        )}
      </section>

      {started && useTyping && phase !== "wrapping_up" ? (
        <div className="iv-type-box">
          <label htmlFor="iv-typed-answer" className="form-label">
            Type your answer
          </label>
          <textarea
            id="iv-typed-answer"
            ref={typedInputRef}
            className="form-input"
            rows={4}
            value={typedAnswer}
            onChange={(e) => {
              if (!answerStartedAtRef.current) answerStartedAtRef.current = Date.now();
              setTypedAnswer(e.target.value);
            }}
            placeholder="Write the answer you would say aloud…"
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="form-hint">
              {speechSupported
                ? "Switch back to microphone anytime above."
                : "Your browser does not expose speech recognition; typed answers are evaluated identically."}
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={phase === "processing" || !typedAnswer.trim()}
              onClick={() => void submitAnswer()}
            >
              <Send size={13} />
              Send answer
            </button>
          </div>
        </div>
      ) : null}

      {pauseModalOpen ? (
        <div
          className="iv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="iv-pause-title"
        >
          <div className="iv-modal">
            <h3 id="iv-pause-title" className="section-title">
              Interview paused
            </h3>
            <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
              Your progress is saved automatically. You can resume right here anytime, even after a
              page refresh.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setPauseModalOpen(false);
                  startListening();
                }}
              >
                Resume interview
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={candidateAnswerCount === 0}
                onClick={generateReport}
              >
                End &amp; generate report
              </button>
              <Link
                href="/interview"
                className="btn btn-ghost"
                style={{ justifyContent: "center" }}
              >
                Leave for now
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="iv-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
