import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { brand } from "@/lib/brand";

type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

const globalForRateLimit = globalThis as unknown as {
  buckets?: Map<string, Bucket>;
  upstash?: Map<string, Ratelimit>;
};

function getBuckets() {
  globalForRateLimit.buckets ??= new Map<string, Bucket>();
  return globalForRateLimit.buckets;
}

function getUpstash(limit: number, windowSeconds: number): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const key = `${limit}:${windowSeconds}`;
  globalForRateLimit.upstash ??= new Map<string, Ratelimit>();
  const existing = globalForRateLimit.upstash.get(key);
  if (existing) return existing;

  const limiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
    analytics: false,
    prefix: `${brand.slug}:ratelimit`,
  });
  globalForRateLimit.upstash.set(key, limiter);
  return limiter;
}

export async function checkRateLimit(input: {
  key: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const upstash = getUpstash(input.limit, input.windowSeconds);

  if (upstash) {
    try {
      const result = await upstash.limit(input.key);
      return {
        success: result.success,
        remaining: result.remaining,
        resetAt: result.reset,
      };
    } catch {
      // Jangan blokir pengguna sah ketika penyedia rate limit bermasalah.
    }
  }

  const now = Date.now();
  const buckets = getBuckets();
  const existing = buckets.get(input.key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + input.windowSeconds * 1000;
    buckets.set(input.key, { count: 1, resetAt });
    return { success: true, remaining: input.limit - 1, resetAt };
  }

  existing.count += 1;
  return {
    success: existing.count <= input.limit,
    remaining: Math.max(0, input.limit - existing.count),
    resetAt: existing.resetAt,
  };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip") ?? "unknown";
}
