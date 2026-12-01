import { NextResponse } from "next/server";
import { GUEST_COOKIE_NAME } from "@/lib/db/session";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

// Lưu bộ đếm trong bộ nhớ tiến trình server (phù hợp single-instance / dev / MVP)
const globalForRateLimit = globalThis as unknown as {
  rateLimitStore?: Map<string, RateLimitBucket>;
};

const store = globalForRateLimit.rateLimitStore ?? new Map<string, RateLimitBucket>();
globalForRateLimit.rateLimitStore = store;

function getClientIdentifier(request: Request): string {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const guestMatch = cookieHeader.match(
    new RegExp(`(?:^|;\\s*)${GUEST_COOKIE_NAME}=([^;]+)`)
  );
  if (guestMatch?.[1]) {
    return `guest:${guestMatch[1]}`;
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return `ip:${forwarded.split(",")[0].trim()}`;
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return `ip:${realIp.trim()}`;
  }

  return "ip:local";
}

function cleanupExpiredBuckets(now: number) {
  if (store.size < 500) return;
  for (const [key, bucket] of store.entries()) {
    if (bucket.resetAt <= now) {
      store.delete(key);
    }
  }
}

interface RateLimitOptions {
  keyPrefix: string;
  limit: number;
  windowMs: number;
}

/**
 * Kiểm tra giới hạn tần suất gọi API.
 * Trả về NextResponse (429) nếu vượt ngưỡng, hoặc null nếu hợp lệ.
 */
export function checkRateLimit(
  request: Request,
  options: RateLimitOptions
): NextResponse | null {
  const now = Date.now();
  cleanupExpiredBuckets(now);

  const clientId = getClientIdentifier(request);
  const key = `${options.keyPrefix}:${clientId}`;
  const current = store.get(key);

  if (!current || current.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + options.windowMs });
    return null;
  }

  if (current.count >= options.limit) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((current.resetAt - now) / 1000)
    );
    return NextResponse.json(
      {
        error: `Bạn thao tác quá nhanh. Vui lòng thử lại sau ${retryAfterSeconds} giây.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSeconds),
        },
      }
    );
  }

  current.count += 1;
  return null;
}
