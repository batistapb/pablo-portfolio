// Best-effort in-memory rate limiter for the public tool routes.
//
// Serverless instances are ephemeral and may be replicated, so this caps abuse
// *per instance* rather than globally. It removes the "unlimited" problem
// (anonymous scan proxy, OSV fan-out amplification) at zero cost / zero config.
// For a hard global cap, back it with a shared store (e.g. Upstash Redis).

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 5000;

export interface RateLimitResult {
  ok: boolean;
  /** Seconds until the current window resets. */
  retryAfter: number;
}

/** Fixed-window counter. Returns `ok: false` once `limit` is exceeded in `windowSec`. */
export function rateLimit(key: string, limit: number, windowSec: number): RateLimitResult {
  const now = Date.now();
  let b = buckets.get(key);

  if (!b || b.resetAt <= now) {
    // Crude bound so a flood of distinct IPs can't grow the map forever.
    if (buckets.size >= MAX_KEYS) buckets.clear();
    b = { count: 0, resetAt: now + windowSec * 1000 };
    buckets.set(key, b);
  }

  b.count++;
  if (b.count > limit) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }
  return { ok: true, retryAfter: 0 };
}

/** Best-effort client IP from the proxy headers Vercel/most hosts set. */
export function clientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
