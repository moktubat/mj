import { MAX_BODY_BYTES, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS, type AssistantErrorCode } from "@/lib/assistant/config";
import { INJECTION_REPLY, getSystemPrompt, looksLikeInjection } from "@/lib/assistant/prompt";
import { getProvider } from "@/lib/assistant/providers";
import { ProviderError } from "@/lib/assistant/providers/types";
import { checkRate } from "@/lib/assistant/rateLimit";
import { parseRequest } from "@/lib/assistant/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const encoder = new TextEncoder();
const baseHeaders = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

const isDev = process.env.NODE_ENV === "development";

/** `debug` (the real upstream reason) is only ever sent in development, never in production. */
function fail(status: number, code: AssistantErrorCode, message: string, extra: Record<string, string> = {}, debug?: string) {
  return Response.json({ error: { code, message, ...(isDev && debug ? { debug } : {}) } }, { status, headers: { ...baseHeaders, ...extra } });
}

/** Server-side diagnostics. Contains status/reason text from Google, never the key or any visitor text. */
function logProviderError(provider: string, model: string | undefined, where: string, e: ProviderError) {
  console.error(`[assistant] ${provider} model=${model ?? "?"} ${where} kind=${e.kind} ${e.detail ?? e.message}`);
}

/** One JSON object per line. The client reads these as they arrive. */
function line(obj: { type: "delta"; text: string } | { type: "error"; code: AssistantErrorCode; message: string } | { type: "done" }) {
  return encoder.encode(JSON.stringify(obj) + "\n");
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip") || "unknown";
}

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from some browsers omit it; cross-site POSTs always send it
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

function mapProviderError(err: ProviderError): { status: number; code: AssistantErrorCode; message: string; retry?: string } {
  switch (err.kind) {
    case "quota":
      return {
        status: 429,
        code: "quota_exhausted",
        message: "The AI assistant has reached its free usage limit for now. Browse the quick answers below, or try again later.",
        retry: String(err.retryAfterSec ?? 60),
      };
    case "blocked":
      return { status: 422, code: "blocked", message: "I can't answer that one. Try asking about Moktubat's skills, projects or experience." };
    case "model_unavailable":
    case "auth":
    case "bad_request":
      // Never reveal why (wrong key, wrong model name); that is for the server log only.
      return { status: 503, code: "not_configured", message: "The AI assistant is not available right now. Browse the quick answers below instead." };
    default:
      return { status: 503, code: "unavailable", message: "The AI assistant is temporarily unavailable. Browse the quick answers below, or try again soon." };
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "invalid_request", "Forbidden.");

  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return fail(413, "invalid_request", "That request is too large.");

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return fail(400, "invalid_request", "Could not read the request.");
  }
  if (raw.length > MAX_BODY_BYTES) return fail(413, "invalid_request", "That request is too large.");

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "invalid_request", "The request must be valid JSON.");
  }

  const parsed = parseRequest(body);
  if (!parsed.ok) return fail(400, "invalid_request", parsed.message);
  const { sessionId, messages } = parsed.value;

  // Limit by IP and by session id, so rotating one does not bypass the other.
  for (const key of [`ip:${clientIp(req)}`, `sid:${sessionId}`]) {
    const rate = checkRate(key, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
    if (!rate.ok) {
      return fail(429, "rate_limited", `You're sending messages quickly. Please wait ${rate.retryAfterSec} seconds and try again.`, {
        "Retry-After": String(rate.retryAfterSec),
      });
    }
  }

  const last = messages[messages.length - 1].content;
  if (looksLikeInjection(last)) {
    // Answered locally: no model call, no quota spent.
    return new Response(
      new ReadableStream({
        start(c) {
          c.enqueue(line({ type: "delta", text: INJECTION_REPLY }));
          c.enqueue(line({ type: "done" }));
          c.close();
        },
      }),
      { headers: { ...baseHeaders, "Content-Type": "application/x-ndjson; charset=utf-8" } },
    );
  }

  const provider = getProvider();
  if (!provider) {
    console.error("[assistant] GEMINI_API_KEY is not set (or empty) on the server. Add it to .env.local and restart `next dev`.");
    return fail(503, "not_configured", "The AI assistant is not set up yet. Browse the quick answers below instead.", {}, "GEMINI_API_KEY is empty or missing on the server.");
  }

  const iterator = provider.stream({ system: getSystemPrompt(), messages, signal: req.signal })[Symbol.asyncIterator]();

  // Wait for the first chunk so quota/auth problems become a proper HTTP status instead of a broken stream.
  let first: IteratorResult<string>;
  try {
    first = await iterator.next();
  } catch (err) {
    if (req.signal.aborted) return new Response(null, { status: 499 });
    const e = err instanceof ProviderError ? err : new ProviderError("unavailable", "Unexpected error.");
    logProviderError(provider.name, provider.model, "start", e);
    const m = mapProviderError(e);
    return fail(m.status, m.code, m.message, m.retry ? { "Retry-After": m.retry } : {}, `${provider.model}: ${e.detail ?? e.message}`);
  }

  const stream = new ReadableStream({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(line({ type: "delta", text: first.value }));
        while (true) {
          const next = await iterator.next();
          if (next.done) break;
          controller.enqueue(line({ type: "delta", text: next.value }));
        }
        controller.enqueue(line({ type: "done" }));
      } catch (err) {
        if (!req.signal.aborted) {
          const e = err instanceof ProviderError ? err : new ProviderError("unavailable", "Unexpected error.");
          logProviderError(provider.name, provider.model, "mid-stream", e);
          const m = mapProviderError(e);
          controller.enqueue(line({ type: "error", code: m.code, message: m.message }));
        }
      } finally {
        controller.close();
      }
    },
    cancel() {
      iterator.return?.(undefined);
    },
  });

  return new Response(stream, {
    headers: { ...baseHeaders, "Content-Type": "application/x-ndjson; charset=utf-8", "X-Accel-Buffering": "no" },
  });
}

export function GET() {
  return fail(405, "invalid_request", "Use POST.", { Allow: "POST" });
}
