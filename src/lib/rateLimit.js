import "server-only";
import { NextResponse } from "next/server";

const buckets = new Map();

function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

/**
 * Sliding-window in-memory rate limiter for auth and AI routes.
 */
export function checkRateLimit(request, { bucket, limit = 20, windowMs = 60_000 }) {
  const now = Date.now();
  const key = `${bucket}:${getClientIp(request)}`;
  const cutoff = now - windowMs;

  let timestamps = buckets.get(key) || [];
  timestamps = timestamps.filter((t) => t > cutoff);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0];
    const retryAfter = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, timestamps);
    return {
      allowed: false,
      response: NextResponse.json(
        { message: `Too many requests. Please try again in ${retryAfter} seconds.` },
        { status: 429, headers: { "Retry-After": String(retryAfter) } },
      ),
    };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);

  // Prevent unbounded growth
  if (buckets.size > 5000) {
    for (const [k, list] of buckets.entries()) {
      if (!list.length || list[list.length - 1] <= cutoff) buckets.delete(k);
    }
  }

  return { allowed: true };
}
