import type { ChatMessage } from "../validate";

export type ProviderErrorKind = "quota" | "auth" | "model_unavailable" | "unavailable" | "blocked" | "bad_request";

/** Thrown by providers. The route maps `kind` to an HTTP status and a friendly message. */
export class ProviderError extends Error {
  constructor(
    public kind: ProviderErrorKind,
    message: string,
    public retryAfterSec?: number,
    /** Safe-to-log diagnostics (HTTP status, Google error status and message). Never contains the key. */
    public detail?: string,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

export type StreamRequest = {
  system: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
};

/** To add another provider, implement this and register it in providers/index.ts. */
export interface AssistantProvider {
  readonly name: string;
  /** Model id in use, for diagnostics. */
  readonly model?: string;
  /** Yields text chunks as they arrive. Throws ProviderError. */
  stream(req: StreamRequest): AsyncGenerator<string, void, void>;
}
