import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "sg_session";
const SESSION_TOKEN = process.env.ADMIN_TOKEN ?? "sg-demo-session-2026";

// Protect /admin pages (but not the login page). API routes guard themselves.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin/login")) return NextResponse.next();

  const authed = req.cookies.get(SESSION_COOKIE)?.value === SESSION_TOKEN;
  if (!authed) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
