/**
 * Per-IP fixed-window rate limiting, held in process memory.
 *
 * Deliberately the simplest thing that works for a demo running on one instance:
 * counters reset when the process restarts, and each instance keeps its own
 * counts, so this is not a real limit across a horizontally scaled deployment.
 * It exists so an open textarea wired to a metered API key cannot be drained by
 * anyone who finds the page. If this ever goes somewhere public, replace the map
 * with a shared store — the call sites will not need to change.
 */

type Window = { count: number; resetAt: number };

const buckets = new Map<string, Map<string, Window>>();

export type RateLimitResult = {
  ok: boolean;
  /** Requests left in the current window. */
  remaining: number;
  /** Seconds until the window resets. Send as Retry-After on a 429. */
  retryAfter: number;
};

export function rateLimit(
  bucket: string,
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  let windows = buckets.get(bucket);
  if (!windows) {
    windows = new Map();
    buckets.set(bucket, windows);
  }

  // Opportunistic prune so an unbounded key space (every IP that ever visits)
  // does not grow forever. Cheap because expired windows are the common case.
  if (windows.size > 5_000) {
    for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
  }

  const existing = windows.get(key);
  if (!existing || existing.resetAt <= now) {
    const fresh = { count: 1, resetAt: now + windowMs };
    windows.set(key, fresh);
    return {
      ok: true,
      remaining: limit - 1,
      retryAfter: Math.ceil(windowMs / 1000),
    };
  }

  const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  if (existing.count >= limit) {
    return { ok: false, remaining: 0, retryAfter };
  }

  existing.count += 1;
  return { ok: true, remaining: limit - existing.count, retryAfter };
}

/**
 * Best-effort client identity. Behind a proxy the forwarded headers are the only
 * signal available; locally they are absent and everything shares one bucket,
 * which is fine — the limit is a spend guard, not an authentication boundary.
 */
export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip")?.trim() || "local";
}
