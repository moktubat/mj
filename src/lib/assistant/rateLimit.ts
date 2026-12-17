/**
 * Small in-memory sliding-window rate limiter. No database needed.
 * Limitation: state lives in one server instance. On serverless hosting each instance has its own
 * counters, so this is a best-effort guard; Gemini's own quota remains the hard limit.
 */
const hits = new Map<string, number[]>();
let lastSweep = 0;

export type RateResult = { ok: true } | { ok: false; retryAfterSec: number };

export function checkRate(key: string, max: number, windowMs: number, now = Date.now()): RateResult {
  if (now - lastSweep > windowMs) {
    lastSweep = now;
    for (const [k, stamps] of hits) {
      if (!stamps.some((t) => now - t < windowMs)) hits.delete(k);
    }
  }
  const stamps = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (stamps.length >= max) {
    hits.set(key, stamps);
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((stamps[0] + windowMs - now) / 1000)) };
  }
  stamps.push(now);
  hits.set(key, stamps);
  return { ok: true };
}
