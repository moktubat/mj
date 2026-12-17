import { DEFAULT_GEMINI_MODEL, MAX_OUTPUT_TOKENS } from "../config";
import { ProviderError, type AssistantProvider, type StreamRequest } from "./types";

const DEFAULT_BASE = "https://generativelanguage.googleapis.com/v1beta";

/**
 * Google Gemini through the Generative Language REST API (Google AI Studio keys), streaming over SSE.
 * Uses plain fetch, so there is no SDK to ship or maintain. The key stays on the server and goes
 * in a header, never in the URL, so it cannot end up in logs.
 * Only the model named in GEMINI_MODEL is ever called: there is no automatic fallback to another model.
 */
export class GeminiProvider implements AssistantProvider {
  readonly name = "gemini";

  constructor(
    private apiKey: string,
    readonly model: string = DEFAULT_GEMINI_MODEL,
    private base: string = DEFAULT_BASE,
  ) {}

  async *stream({ system, messages, signal }: StreamRequest): AsyncGenerator<string, void, void> {
    const url = `${this.base}/models/${encodeURIComponent(this.model)}:streamGenerateContent?alt=sse`;
    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": this.apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          generationConfig: { temperature: 0.3, maxOutputTokens: MAX_OUTPUT_TOKENS },
        }),
      });
    } catch (err) {
      if (signal?.aborted) throw err;
      throw new ProviderError("unavailable", "Could not reach the AI service.");
    }

    if (!res.ok) throw await toProviderError(res);
    if (!res.body) throw new ProviderError("unavailable", "The AI service returned an empty response.");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let produced = false;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let nl: number;
        while ((nl = buffer.indexOf("\n")) !== -1) {
          const line = buffer.slice(0, nl).replace(/\r$/, "");
          buffer = buffer.slice(nl + 1);
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;

          let json: GeminiChunk;
          try {
            json = JSON.parse(payload);
          } catch {
            continue;
          }
          if (json.promptFeedback?.blockReason) throw new ProviderError("blocked", "The request was blocked by the safety filter.");
          const cand = json.candidates?.[0];
          const text = cand?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
          if (text) {
            produced = true;
            yield text;
          }
          if (cand?.finishReason === "SAFETY" && !produced) throw new ProviderError("blocked", "The answer was blocked by the safety filter.");
        }
      }
    } finally {
      reader.cancel().catch(() => {});
    }

    if (!produced) throw new ProviderError("unavailable", "The AI service returned no text.");
  }
}

type GeminiChunk = {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
};

async function toProviderError(res: Response): Promise<ProviderError> {
  let status = "";
  let message = "";
  try {
    const j = (await res.json()) as { error?: { status?: string; message?: string } };
    status = j.error?.status ?? "";
    message = j.error?.message ?? "";
  } catch {
    /* body was not JSON */
  }
  const retry = Number(res.headers.get("retry-after"));
  const retryAfterSec = Number.isFinite(retry) && retry > 0 ? retry : undefined;

  const detail = `HTTP ${res.status} ${status}: ${message}`.slice(0, 400);
  if (res.status === 429 || status === "RESOURCE_EXHAUSTED") return new ProviderError("quota", "Quota exhausted.", retryAfterSec, detail);
  if (res.status === 401 || res.status === 403 || /api key/i.test(message)) return new ProviderError("auth", "The API key was rejected.", undefined, detail);
  // 404 means the model id is wrong, retired, or closed to new users: a configuration problem, not an outage.
  if (res.status === 404) return new ProviderError("model_unavailable", "The configured model is not available.", undefined, detail);
  if (res.status === 400) return new ProviderError("bad_request", "The AI service rejected the request.", undefined, detail);
  return new ProviderError("unavailable", "The AI service is temporarily unavailable.", undefined, detail);
}
