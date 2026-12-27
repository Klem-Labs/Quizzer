import { getVerifiedUser } from "@/lib/auth";
import { transcribeAudio } from "@/lib/interview/engine";
import { getAvailableProviders, ProviderError } from "@/lib/interview/providers";

export const dynamic = "force-dynamic";

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB clip limit

export async function POST(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  if (!getAvailableProviders().whisperAvailable) {
    return Response.json(
      { fallback: true, error: "Groq Whisper is not configured on this server. Using browser speech recognition." },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ fallback: true, error: "Invalid audio upload." }, { status: 400 });
  }

  const audio = form.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0) {
    return Response.json({ fallback: true, error: "No audio clip received." }, { status: 400 });
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return Response.json(
      { fallback: true, error: "Audio clip exceeds 4 MB limit. Try a shorter answer." },
      { status: 413 },
    );
  }

  const filename = audio instanceof File && audio.name ? audio.name : "answer.webm";
  const language = typeof form.get("language") === "string" ? String(form.get("language")) : "en";

  try {
    const result = await transcribeAudio({ audio, filename, language });
    return Response.json({ text: result.text, model: result.model, fallback: false });
  } catch (err) {
    const status = err instanceof ProviderError && err.status === 429 ? 429 : 503;
    return Response.json(
      {
        fallback: true,
        error:
          status === 429
            ? "Groq Whisper quota reached for now. Switched back to browser speech recognition."
            : "Could not transcribe audio via Whisper. Switched back to browser speech recognition.",
      },
      { status },
    );
  }
}
