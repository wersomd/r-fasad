// Mock single-account admin auth.
// Credentials & token can be overridden via env; defaults are fine for the demo.
import { cookies } from "next/headers";

export const ADMIN_USER = process.env.ADMIN_USER ?? "admin";
export const ADMIN_PASS = process.env.ADMIN_PASS ?? "admin123";
export const SESSION_COOKIE = "sg_session";
export const SESSION_TOKEN = process.env.ADMIN_TOKEN ?? "sg-demo-session-2026";

export function validCredentials(username: string, password: string): boolean {
  return username === ADMIN_USER && password === ADMIN_PASS;
}

/** Server-side check for route handlers / server components. */
export async function isAuthed(): Promise<boolean> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value === SESSION_TOKEN;
}
