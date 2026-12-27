"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, ShieldCheck, Volume2, X } from "lucide-react";
import {
  INTERVIEW_LEVELS,
  INTERVIEW_PERSONAS,
  INTERVIEW_PRESETS,
  type InterviewType,
  type ProviderPreference,
  type ProvidersResponse,
} from "@/lib/interview/schemas";

const VOICE_PREFS_KEY = "quizzer_interview_voice";

export function InterviewSetup() {
  const router = useRouter();
  const [roleTitle, setRoleTitle] = useState<string>(INTERVIEW_PRESETS[0].roleTitle);
  const [level, setLevel] = useState<string>(INTERVIEW_PRESETS[0].level);
  const [interviewType, setInterviewType] = useState<InterviewType>(
    INTERVIEW_PRESETS[0].interviewType,
  );
  const [targetMinutes, setTargetMinutes] = useState<number>(INTERVIEW_PRESETS[0].targetMinutes);
  const [persona, setPersona] = useState<string>(INTERVIEW_PERSONAS[1]);
  const [activePreset, setActivePreset] = useState<string>(INTERVIEW_PRESETS[0].id);

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState<string>(
    INTERVIEW_PRESETS[0].jobDescription,
  );

  const [providersState, setProvidersState] = useState<ProvidersResponse | null>(null);
  const [preferredProvider, setPreferredProvider] = useState<ProviderPreference>("auto");

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState<string>("");
  const [voiceRate, setVoiceRate] = useState<number>(1);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/interview/providers")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ProvidersResponse | null) => {
        if (active && data) setProvidersState(data);
      })
      .catch(() => {
        if (active) setProvidersState(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const list = synth
        .getVoices()
        .filter((v) => v.lang.toLowerCase().startsWith("en"));
      setVoices(list);
      if (list.length > 0) {
        setVoiceURI((prev) => prev || list[0].voiceURI);
      }
    };
    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
    return () => synth.removeEventListener("voiceschanged", loadVoices);
  }, []);

  const applyPreset = (presetId: string) => {
    const preset = INTERVIEW_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(preset.id);
    setRoleTitle(preset.roleTitle);
    setLevel(preset.level);
    setInterviewType(preset.interviewType);
    setTargetMinutes(preset.targetMinutes);
    setJobDescription(preset.jobDescription);
  };

  const testVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setError("Speech synthesis is unavailable in this browser. Live captions can still be used.");
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(
      "Hi, welcome to your mock interview. Take your time and think aloud as you answer.",
    );
    const chosen = voices.find((v) => v.voiceURI === voiceURI);
    if (chosen) utterance.voice = chosen;
    utterance.rate = voiceRate;
    synth.speak(utterance);
  };

  const noProvidersConfigured =
    providersState !== null && providersState.providers.every((p) => !p.configured);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (roleTitle.trim().length < 2) {
      setError("Enter a role title before starting.");
      return;
    }

    // Store browser voice preference locally (non-sensitive UI setting)
    try {
      sessionStorage.setItem(VOICE_PREFS_KEY, JSON.stringify({ voiceURI, rate: voiceRate }));
    } catch {
      // Ignore storage errors in private browsing
    }

    setSubmitting(true);
    try {
      let res: Response;
      if (resumeFile) {
        const form = new FormData();
        form.append("roleTitle", roleTitle.trim());
        form.append("level", level);
        form.append("interviewType", interviewType);
        form.append("targetMinutes", String(targetMinutes));
        form.append("persona", persona);
        form.append("preferredProvider", preferredProvider);
        form.append("resumeText", resumeText);
        form.append("jobDescription", jobDescription);
        form.append("resumeFile", resumeFile);
        res = await fetch("/api/interview/prep", { method: "POST", body: form });
      } else {
        res = await fetch("/api/interview/prep", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roleTitle: roleTitle.trim(),
            level,
            interviewType,
            targetMinutes,
            persona,
            preferredProvider,
            resumeText,
            jobDescription,
          }),
        });
      }

      const data = (await res.json().catch(() => ({}))) as {
        sessionId?: string;
        error?: string;
      };
      if (!res.ok || !data.sessionId) {
        setError(data.error ?? "Could not start the interview. Please try again.");
        setSubmitting(false);
        return;
      }

      router.push(`/interview/session/${data.sessionId}`);
    } catch {
      setError("Network error while starting the interview. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form className="form-stack" onSubmit={handleStart}>
      <div className="card card-pad form-stack">
        <div className="iv-preset-row" role="group" aria-label="Role presets">
          {INTERVIEW_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="iv-chip-btn"
              data-active={activePreset === preset.id}
              onClick={() => applyPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="iv-form-grid">
          <div className="form-field">
            <label htmlFor="iv-role">Role title</label>
            <input
              id="iv-role"
              type="text"
              className="form-input"
              value={roleTitle}
              onChange={(e) => {
                setRoleTitle(e.target.value);
                setActivePreset("");
              }}
              placeholder="e.g. Software Development Engineer"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="iv-level">Experience level</label>
            <select
              id="iv-level"
              className="form-input"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              {INTERVIEW_LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="iv-type">Interview focus</label>
            <select
              id="iv-type"
              className="form-input"
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value as InterviewType)}
            >
              <option value="technical">Technical (Core CS & Stack)</option>
              <option value="dsa">DSA & Algorithms</option>
              <option value="system_design">System Design</option>
              <option value="behavioral">Behavioral</option>
              <option value="mixed">Mixed Round</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="iv-duration">Target duration</label>
            <select
              id="iv-duration"
              className="form-input"
              value={targetMinutes}
              onChange={(e) => setTargetMinutes(Number(e.target.value))}
            >
              <option value={15}>15 minutes (short drill)</option>
              <option value={20}>20 minutes (standard)</option>
              <option value={30}>30 minutes (deep round)</option>
              <option value={45}>45 minutes (full loop)</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="iv-persona">Interviewer persona</label>
            <select
              id="iv-persona"
              className="form-input"
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
            >
              {INTERVIEW_PERSONAS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="iv-provider">AI engine</label>
            <select
              id="iv-provider"
              className="form-input"
              value={preferredProvider}
              onChange={(e) => setPreferredProvider(e.target.value as ProviderPreference)}
            >
              <option value="auto">Auto (failover across configured free providers)</option>
              {providersState?.providers.map((p) => (
                <option key={p.id} value={p.id} disabled={!p.configured}>
                  {p.label} {p.configured ? `(${p.turnModel})` : "— not configured"}
                </option>
              ))}
            </select>
            <span className="form-hint">
              {providersState?.whisperAvailable
                ? "Browser speech by default, with optional Groq Whisper push-to-talk in the room."
                : "Uses your browser's built-in speech recognition and voice playback."}
            </span>
          </div>
        </div>

        <div className="iv-form-grid">
          <div className="form-field">
            <label htmlFor="iv-voice">Interviewer voice</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <select
                id="iv-voice"
                className="form-input"
                style={{ flex: "1 1 180px", minWidth: 0 }}
                value={voiceURI}
                onChange={(e) => setVoiceURI(e.target.value)}
              >
                {voices.length === 0 ? (
                  <option value="">Browser default voice</option>
                ) : (
                  voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))
                )}
              </select>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={testVoice}
                aria-label="Test selected voice"
              >
                <Volume2 size={15} />
                Test
              </button>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="iv-rate">Speaking speed ({voiceRate.toFixed(2)}×)</label>
            <input
              id="iv-rate"
              type="range"
              min={0.85}
              max={1.2}
              step={0.05}
              value={voiceRate}
              onChange={(e) => setVoiceRate(Number(e.target.value))}
              style={{ marginTop: 10, accentColor: "var(--accent)" }}
            />
          </div>
        </div>
      </div>

      <div className="daily-grid" style={{ alignItems: "start" }}>
        <div className="card card-pad form-stack">
          <h2 className="section-title">Resume (optional)</h2>
          <div className="form-field">
            <label htmlFor="resume-file">Upload file</label>
            {resumeFile ? (
              <div className="iv-file-row">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <FileText size={16} />
                  <span style={{ overflowWrap: "anywhere" }}>{resumeFile.name}</span>
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove resume file"
                  onClick={() => setResumeFile(null)}
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <input
                id="resume-file"
                type="file"
                accept=".pdf,.docx,.txt,.md"
                className="form-input"
                onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
              />
            )}
            <span className="form-hint">PDF, DOCX, TXT, or Markdown (up to 4 MB).</span>
          </div>

          <div className="form-field">
            <label htmlFor="resume-text">Or paste resume text</label>
            <textarea
              id="resume-text"
              className="form-input"
              rows={6}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Projects, internships, stack, and coursework…"
            />
          </div>
        </div>

        <div className="card card-pad form-stack">
          <h2 className="section-title">Job description or skills</h2>
          <div className="form-field">
            <label htmlFor="target">Focus topics & requirements</label>
            <textarea
              id="target"
              className="form-input"
              rows={9}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="e.g. Operating systems, DBMS transactions, SQL indexing, TCP congestion control, REST APIs."
            />
            <span className="form-hint">
              Matched against Quizzer&apos;s OS, DBMS, and CN notes for realistic follow-ups and study links.
            </span>
          </div>
        </div>
      </div>

      <div className="iv-privacy-note">
        <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        <span>
          Email addresses and phone numbers are stripped automatically before text is sent to
          free-tier AI providers or stored. Free-tier providers may log anonymized prompts for
          model improvement, so omit confidential company data.
        </span>
      </div>

      {noProvidersConfigured ? (
        <p className="form-message" data-tone="error" role="alert">
          No AI provider key is configured on this server yet. Add <code>GEMINI_API_KEY</code> (or{" "}
          <code>GROQ_API_KEY</code> / <code>OPENROUTER_API_KEY</code>) to <code>.env.local</code>{" "}
          and restart the server to start live interviews.
        </p>
      ) : null}

      {error ? (
        <p className="form-message" data-tone="error" role="alert">
          {error}
        </p>
      ) : null}

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || noProvidersConfigured}
        >
          {submitting ? (
            <>
              <Loader2 size={15} className="iv-spin" />
              Preparing interviewer…
            </>
          ) : (
            "Start audio interview"
          )}
        </button>
        <span className="form-hint">
          Your transcript and final report are saved privately to your account.
        </span>
      </div>
    </form>
  );
}
