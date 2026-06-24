// One-shot: apply supabase/schema.sql + supabase/seed.sql to the database in
// DATABASE_URL. Use this instead of the Supabase SQL editor if you prefer the CLI.
//
//   1. Put your Supabase connection string in .env.local as DATABASE_URL
//      (the "Session" pooler / direct connection works best for DDL).
//   2. Run:  node scripts/db-setup.mjs
//
import postgres from "postgres";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();

// Minimal .env.local / .env loader (node doesn't auto-load these for plain scripts).
for (const file of [".env.local", ".env"]) {
  const p = path.join(root, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("✖ DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const schema = readFileSync(path.join(root, "supabase", "schema.sql"), "utf8");
const seed = readFileSync(path.join(root, "supabase", "seed.sql"), "utf8");

const sql = postgres(url, { prepare: false, max: 1 });

try {
  console.log("→ Applying schema…");
  await sql.unsafe(schema);
  console.log("→ Seeding data…");
  await sql.unsafe(seed);
  const [{ cats }] = await sql`SELECT count(*)::int AS cats FROM categories`;
  const [{ prods }] = await sql`SELECT count(*)::int AS prods FROM products`;
  console.log(`✓ Done — ${cats} categories, ${prods} products.`);
} catch (e) {
  console.error("✖ Setup failed:", e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
