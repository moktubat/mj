// Shared limits for the assistant. Used by the route handler AND the client UI so they never drift apart.

export const AGENT_NAME = "MOKTUBAT_AGENT";

/** A visitor's message may not be longer than this (characters). */
export const MAX_MESSAGE_CHARS = 500;
/** How many previous messages are sent along as context. */
export const MAX_HISTORY_MESSAGES = 10;
/** Hard cap on the number of messages accepted in one request. */
export const MAX_REQUEST_MESSAGES = MAX_HISTORY_MESSAGES + 1;
/** Hard cap on the request body (bytes). */
export const MAX_BODY_BYTES = 16 * 1024;

/** A conversation is kept this long after the last activity. */
export const SESSION_TTL_MS = 30 * 60 * 1000;

/** Rate limit: requests per window, per client IP and per session id. */
export const RATE_LIMIT_MAX = 12;
export const RATE_LIMIT_WINDOW_MS = 60 * 1000;

/** Longest answer the model may produce (tokens). Keeps answers short and quota use low. */
export const MAX_OUTPUT_TOKENS = 700;

/**
 * Default model. Override with GEMINI_MODEL.
 * Google retires models for new users over time (gemini-2.5-flash already returns 404 for new keys),
 * so check https://ai.google.dev/gemini-api/docs/models if the assistant reports "model unavailable".
 */
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export type AssistantErrorCode =
  | "invalid_request"
  | "rate_limited"
  | "quota_exhausted"
  | "not_configured"
  | "unavailable"
  | "blocked";
