// Dependency-free fixed-window rate limiter.
//
//  • Local / single warm instance → in-memory Map (good enough to blunt brute force).
//  • Production on Vercel (multiple serverless instances) → set
//      UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
//    and it switches to Upstash Redis over REST automatically. No npm package needed.
//
// In-memory state is per-instance and resets on cold start, so for real
// distributed protection you DO want Upstash (free tier is plenty).

type Result = { ok: boolean; remaining: number; reset: number };

const mem = new Map<string, { count: number; reset: number }>();

function memoryLimit(key: string, limit: number, windowMs: number): Result {
  const now = Date.now();
  const e = mem.get(key);
  if (!e || e.reset < now) {
    mem.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1, reset: now + windowMs };
  }
  e.count++;
  return { ok: e.count <= limit, remaining: Math.max(0, limit - e.count), reset: e.reset };
}

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

async function upstashLimit(key: string, limit: number, windowSec: number): Promise<Result> {
  const res = await fetch(`${UPSTASH_URL}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, windowSec, "NX"], // only set TTL on the first hit of the window
      ["PTTL", key],
    ]),
    cache: "no-store",
  });
  const data = (await res.json()) as { result: number }[];
  const count = Number(data[0].result);
  const pttl = Number(data[2].result);
  const reset = Date.now() + (pttl > 0 ? pttl : windowSec * 1000);
  return { ok: count <= limit, remaining: Math.max(0, limit - count), reset };
}

export async function rateLimit(
  id: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): Promise<Result> {
  const key = `rl:${id}`;
  if (UPSTASH_URL && UPSTASH_TOKEN) {
    try {
      return await upstashLimit(key, limit, Math.ceil(windowMs / 1000));
    } catch {
      // Upstash unreachable → degrade to in-memory rather than failing open hard.
    }
  }
  return memoryLimit(key, limit, windowMs);
}

/** Best-effort client IP (Vercel sets x-forwarded-for). */
export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Standard 429 body + Retry-After header from a limiter result. */
export function tooMany(reset: number) {
  return {
    status: 429 as const,
    retryAfter: Math.max(1, Math.ceil((reset - Date.now()) / 1000)),
  };
}
