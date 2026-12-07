import "server-only";

type Entry = { count: number; resetAt: number };
const buckets = new Map<string, Entry>();

/**
 * A best-effort local limit for development and a small deployment. For a
 * multi-instance production launch, replace this with an atomic Redis/Upstash
 * limiter; this still prevents accidental hammering in a single runtime.
 */
export function takeRateLimit(key: string, max: number, windowMs: number): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  if (current.count >= max) return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  current.count += 1;
  return { ok: true, retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000) };
}

export function requestKey(headers: Headers, purpose: string): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
  return `${purpose}:${forwarded}`;
}
