// Standalone connection test — bypasses Next's env expansion entirely.
import postgres from "postgres";
import { readFileSync } from "node:fs";

const line = readFileSync(".env.local", "utf8").match(/^DATABASE_URL=(.*)$/m)?.[1]?.trim() ?? "";
// Undo any \$ escaping a user/tool may have added for dotenv.
const url = line.replace(/\\\$/g, "$");

const m = url.match(/^postgres(?:ql)?:\/\/([^@]*?):(.*)@([^/?]+)(?:\/([^?]*))?/i);
if (!m) { console.error("Cannot parse DATABASE_URL"); process.exit(1); }
const user = m[1], password = m[2], hostPort = m[3], database = m[4] || "postgres";
const lc = hostPort.lastIndexOf(":");
const host = lc > -1 ? hostPort.slice(0, lc) : hostPort;
const port = lc > -1 ? Number(hostPort.slice(lc + 1)) : 5432;

console.log("user   =", user);
console.log("host   =", host);
console.log("port   =", port);
console.log("pw len =", password.length, "| first:", password[0], "last:", password.at(-1));

const sql = postgres({ host, port, user, password, database, ssl: "require", prepare: false, max: 1, connect_timeout: 15 });
try {
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM products`;
  console.log("✓ CONNECTED — products in DB:", n);
} catch (e) {
  console.error("✖", e.message);
} finally {
  await sql.end();
}
