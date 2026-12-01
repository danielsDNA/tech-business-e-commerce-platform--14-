/**
 * Minimal in-memory sliding-window rate limiter for sensitive public endpoints.
 * For multi instance deployments swap the Map for Redis/Upstash · the call
 * signature stays the same. See README → "Scaling the rate limiter".
 */
type Bucket = { hits: number[]; blockedUntil?: number };

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 5000;

export function rateLimit(
  key: string,
  { limit = 8, windowMs = 60_000, blockMs = 60_000 } = {},
): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  if (buckets.size > MAX_KEYS) buckets.clear();
  const bucket = buckets.get(key) ?? { hits: [] };
  if (bucket.blockedUntil && bucket.blockedUntil > now) {
    return { ok: false, retryAfter: Math.ceil((bucket.blockedUntil - now) / 1000) };
  }
  bucket.hits = bucket.hits.filter((hit) => now - hit < windowMs);
  if (bucket.hits.length >= limit) {
    bucket.blockedUntil = now + blockMs;
    buckets.set(key, bucket);
    return { ok: false, retryAfter: Math.ceil(blockMs / 1000) };
  }
  bucket.hits.push(now);
  bucket.blockedUntil = undefined;
  buckets.set(key, bucket);
  return { ok: true, retryAfter: 0 };
}

export function clientKey(request: Request, scope: string) {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  return `${scope}:${ip}`;
}
