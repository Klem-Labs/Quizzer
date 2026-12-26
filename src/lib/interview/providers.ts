import type { ProviderId, ProviderPreference, ProvidersResponse, ProviderStatus } from "./schemas";

export interface ModelConfig {
  geminiTurnModel: string;
  geminiReportModel: string;
  groqTurnModel: string;
  groqReportModel: string;
  groqWhisperModel: string;
  openrouterFreeModel: string;
}

export function getModelConfig(env: NodeJS.ProcessEnv = process.env): ModelConfig {
  return {
    geminiTurnModel: env.GEMINI_TURN_MODEL?.trim() || "gemini-3.5-flash-lite",
    geminiReportModel: env.GEMINI_REPORT_MODEL?.trim() || "gemini-3.8-flash",
    groqTurnModel: env.GROQ_TURN_MODEL?.trim() || "openai/gpt-oss-20b",
    groqReportModel: env.GROQ_REPORT_MODEL?.trim() || "openai/gpt-oss-120b",
    groqWhisperModel: env.GROQ_WHISPER_MODEL?.trim() || "whisper-large-v3-turbo",
    openrouterFreeModel: env.OPENROUTER_FREE_MODEL?.trim() || "openrouter/free",
  };
}

/**
 * Reports configured free-tier providers and Whisper availability without
 * exposing any API key material.
 */
export function getAvailableProviders(env: NodeJS.ProcessEnv = process.env): ProvidersResponse {
  const models = getModelConfig(env);
  const providers: ProviderStatus[] = [
    {
      id: "gemini",
      label: "Gemini Free Tier",
      turnModel: models.geminiTurnModel,
      reportModel: models.geminiReportModel,
      configured: Boolean(env.GEMINI_API_KEY?.trim()),
    },
    {
      id: "groq",
      label: "Groq Free Tier",
      turnModel: models.groqTurnModel,
      reportModel: models.groqReportModel,
      configured: Boolean(env.GROQ_API_KEY?.trim()),
    },
    {
      id: "openrouter",
      label: "OpenRouter Free",
      turnModel: models.openrouterFreeModel,
      reportModel: models.openrouterFreeModel,
      configured: Boolean(env.OPENROUTER_API_KEY?.trim()),
    },
  ];
  const defaultProvider = providers.find((p) => p.configured)?.id ?? null;
  return {
    providers,
    whisperAvailable: Boolean(env.GROQ_API_KEY?.trim()),
    defaultProvider,
  };
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly provider: ProviderId,
    public readonly retryable: boolean,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

export interface JsonGenerationRequest {
  tier: "turn" | "report";
  systemPrompt: string;
  userPrompt: string;
  preferredProvider?: ProviderPreference;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

export interface JsonGenerationResult {
  data: unknown;
  provider: ProviderId;
  model: string;
  rawText: string;
}

export function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Model returned an empty response.");
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown code fence if the provider wrapped JSON in ```json ... ```
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced) {
      return JSON.parse(fenced[1].trim());
    }
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("Could not parse JSON from model response.");
  }
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 408 || status === 500 || status === 502 || status === 503 || status === 504;
}

function getProviderOrder(
  preferred: ProviderPreference | undefined,
  env: NodeJS.ProcessEnv,
): ProviderId[] {
  const configured = getAvailableProviders(env)
    .providers.filter((p) => p.configured)
    .map((p) => p.id);
  if (!preferred || preferred === "auto") return configured;
  return [
    ...configured.filter((id) => id === preferred),
    ...configured.filter((id) => id !== preferred),
  ];
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(
  req: JsonGenerationRequest,
  env: NodeJS.ProcessEnv,
  fetchImpl: typeof fetch,
): Promise<{ text: string; model: string }> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new ProviderError("Gemini API key is not configured.", 503, "gemini", true);
  const models = getModelConfig(env);
  const model = req.tier === "turn" ? models.geminiTurnModel : models.geminiReportModel;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetchWithTimeout(
    fetchImpl,
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: req.systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: req.userPrompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: req.temperature ?? (req.tier === "turn" ? 0.55 : 0.3),
          maxOutputTokens: req.maxOutputTokens ?? (req.tier === "turn" ? 700 : 4096),
        },
      }),
    },
    req.timeoutMs ?? (req.tier === "turn" ? 20_000 : 45_000),
  );

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ProviderError(
      `Gemini returned HTTP ${res.status}: ${body.slice(0, 200)}`,
      res.status,
      "gemini",
      isRetryableStatus(res.status),
    );
  }

  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) {
    throw new ProviderError("Gemini returned an empty response.", 502, "gemini", true);
  }
  return { text, model };
}

async function callOpenAiCompatible(
  provider: "groq" | "openrouter",
  req: JsonGenerationRequest,
  env: NodeJS.ProcessEnv,
  fetchImpl: typeof fetch,
): Promise<{ text: string; model: string }> {
  const models = getModelConfig(env);
  const isGroq = provider === "groq";
  const apiKey = (isGroq ? env.GROQ_API_KEY : env.OPENROUTER_API_KEY)?.trim();
  if (!apiKey) {
    throw new ProviderError(`${provider} API key is not configured.`, 503, provider, true);
  }
  const model = isGroq
    ? req.tier === "turn"
      ? models.groqTurnModel
      : models.groqReportModel
    : models.openrouterFreeModel;
  const endpoint = isGroq
    ? "https://api.groq.com/openai/v1/chat/completions"
    : "https://openrouter.ai/api/v1/chat/completions";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
  if (!isGroq) {
    headers["HTTP-Referer"] = env.NEXT_PUBLIC_SITE_URL || "https://quizzer.local";
    headers["X-Title"] = "Quizzer Mock Interview";
  }

  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: "system", content: req.systemPrompt },
      { role: "user", content: req.userPrompt },
    ],
    temperature: req.temperature ?? (req.tier === "turn" ? 0.55 : 0.3),
    max_tokens: req.maxOutputTokens ?? (req.tier === "turn" ? 700 : 4096),
  };
  // Groq supports strict JSON object mode reliably; OpenRouter free models may vary.
  if (isGroq) {
    body.response_format = { type: "json_object" };
  }

  const res = await fetchWithTimeout(
    fetchImpl,
    endpoint,
    {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    },
    req.timeoutMs ?? (req.tier === "turn" ? 20_000 : 45_000),
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new ProviderError(
      `${provider} returned HTTP ${res.status}: ${errText.slice(0, 200)}`,
      res.status,
      provider,
      isRetryableStatus(res.status),
    );
  }

  const json = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = json.choices?.[0]?.message?.content ?? "";
  if (!text) {
    throw new ProviderError(`${provider} returned an empty response.`, 502, provider, true);
  }
  return { text, model };
}

/**
 * Runs a JSON generation request across configured free-tier providers with
 * automatic failover on HTTP 429, transient 5xx, timeouts, or parse failures.
 */
export async function generateStructuredJson(
  req: JsonGenerationRequest,
  deps: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch } = {},
): Promise<JsonGenerationResult> {
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const order = getProviderOrder(req.preferredProvider, env);

  if (order.length === 0) {
    throw new ProviderError(
      "No AI provider API key is configured on the server. Add GEMINI_API_KEY (or GROQ_API_KEY / OPENROUTER_API_KEY) to .env.local.",
      503,
      "gemini",
      false,
    );
  }

  const errors: string[] = [];
  for (const provider of order) {
    try {
      const result =
        provider === "gemini"
          ? await callGemini(req, env, fetchImpl)
          : await callOpenAiCompatible(provider, req, env, fetchImpl);
      const data = extractJsonObject(result.text);
      return {
        data,
        provider,
        model: result.model,
        rawText: result.text,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${provider}: ${msg}`);
      // Try next configured provider on any transient/quota/parse failure
      continue;
    }
  }

  throw new Error(
    `All configured AI providers failed. ${errors.join(" | ")}`,
  );
}

/**
 * Transcribes a short push-to-talk audio clip via Groq Whisper free tier.
 */
export async function transcribeWithGroqWhisper(
  params: { audio: Blob; filename: string; language?: string },
  deps: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch } = {},
): Promise<{ text: string; model: string }> {
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const apiKey = env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new ProviderError("Groq Whisper is not configured.", 503, "groq", false);
  }
  const models = getModelConfig(env);
  const form = new FormData();
  form.append("file", params.audio, params.filename);
  form.append("model", models.groqWhisperModel);
  form.append("response_format", "json");
  if (params.language) form.append("language", params.language);

  const res = await fetchWithTimeout(
    fetchImpl,
    "https://api.groq.com/openai/v1/audio/transcriptions",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    },
    25_000,
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new ProviderError(
      `Groq Whisper returned HTTP ${res.status}: ${errText.slice(0, 200)}`,
      res.status,
      "groq",
      isRetryableStatus(res.status),
    );
  }

  const json = (await res.json()) as { text?: string };
  return { text: (json.text ?? "").trim(), model: models.groqWhisperModel };
}
