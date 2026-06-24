import { NextResponse } from "next/server";
import { validCredentials, SESSION_COOKIE, SESSION_TOKEN } from "@/lib/auth";
import { rateLimit, clientIp, tooMany } from "@/lib/rate-limit";

export async function POST(req: Request) {
  // Throttle brute-force: 8 attempts per IP per 15 minutes.
  const rl = await rateLimit(`login:${clientIp(req)}`, { limit: 8, windowMs: 15 * 60 * 1000 });
  if (!rl.ok) {
    const t = tooMany(rl.reset);
    return NextResponse.json(
      { error: "Слишком много попыток входа. Попробуйте позже." },
      { status: t.status, headers: { "Retry-After": String(t.retryAfter) } },
    );
  }

  const { username, password } = await req.json().catch(() => ({}));

  if (!validCredentials(String(username ?? ""), String(password ?? ""))) {
    return NextResponse.json({ error: "Неверный логин или пароль" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, SESSION_TOKEN, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // HTTPS-only in prod (Vercel)
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
  return res;
}
