import { MAX_HISTORY_MESSAGES, MAX_MESSAGE_CHARS, MAX_REQUEST_MESSAGES } from "./config";

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ParsedRequest = { sessionId: string; messages: ChatMessage[] };

const SESSION_ID = /^[A-Za-z0-9_-]{8,64}$/;

// Control characters (except tab / newline) have no place in a chat message.
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function cleanText(s: string): string {
  return s.replace(CONTROL_CHARS, "").replace(/\r\n?/g, "\n").trim();
}

/** Validates an untrusted JSON body. Returns the cleaned request or a message safe to show the visitor. */
export function parseRequest(body: unknown): { ok: true; value: ParsedRequest } | { ok: false; message: string } {
  if (typeof body !== "object" || body === null) return { ok: false, message: "The request body must be a JSON object." };
  const { sessionId, messages } = body as Record<string, unknown>;

  if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) {
    return { ok: false, message: "Missing or invalid session id." };
  }
  if (!Array.isArray(messages) || messages.length === 0) return { ok: false, message: "Send at least one message." };
  if (messages.length > MAX_REQUEST_MESSAGES) return { ok: false, message: "Too many messages in one request." };

  const clean: ChatMessage[] = [];
  for (const m of messages) {
    if (typeof m !== "object" || m === null) return { ok: false, message: "Invalid message." };
    const { role, content } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") {
      return { ok: false, message: "Invalid message." };
    }
    const text = cleanText(content);
    if (!text) return { ok: false, message: "Messages cannot be empty." };
    // Earlier assistant turns are context only, so trim rather than reject; visitor turns are strictly limited.
    if (role === "user" && text.length > MAX_MESSAGE_CHARS) {
      return { ok: false, message: `Please keep your message under ${MAX_MESSAGE_CHARS} characters.` };
    }
    clean.push({ role, content: role === "assistant" ? text.slice(0, 2000) : text });
  }

  if (clean[clean.length - 1].role !== "user") return { ok: false, message: "The last message must be from the user." };
  // Gemini needs the conversation to start with a user turn and alternate sensibly.
  while (clean.length > 0 && clean[0].role !== "user") clean.shift();
  return { ok: true, value: { sessionId, messages: clean.slice(-MAX_HISTORY_MESSAGES) } };
}
