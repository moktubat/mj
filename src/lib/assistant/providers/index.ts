import { DEFAULT_GEMINI_MODEL } from "../config";
import { GeminiProvider } from "./gemini";
import type { AssistantProvider } from "./types";

/** Returns the configured provider, or null when no API key is set. */
export function getProvider(): AssistantProvider | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  // GEMINI_API_BASE exists so the stack can be tested against a local mock without a real key.
  const base = process.env.GEMINI_API_BASE?.trim() || undefined;
  return new GeminiProvider(key, model, base);
}
