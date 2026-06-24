// Dump the local SQLite store into Postgres-compatible seed SQL for Supabase.
// Run: node scripts/dump-postgres.mjs  ->  writes supabase/seed.sql
import { DatabaseSync } from "node:sqlite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const db = new DatabaseSync(path.join(root, "data", "store.db"));

const q = (v) => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number" || typeof v === "bigint") return String(v);
  return "'" + String(v).replace(/'/g, "''") + "'";
};

const TABLES = {
  categories: ["id", "slug", "name", "description", "icon", "sort"],
  products: ["id", "sku", "name", "slug", "category_id", "price", "old_price", "unit", "stock", "image", "description", "featured", "created_at"],
  orders: ["id", "customer_name", "phone", "address", "comment", "status", "total", "created_at"],
  order_items: ["id", "order_id", "product_id", "name", "price", "qty", "unit"],
};

let out = "-- R-Fasad seed data (generated from local SQLite). Run AFTER schema.sql.\nBEGIN;\n";

for (const [table, cols] of Object.entries(TABLES)) {
  const rows = db.prepare(`SELECT ${cols.join(", ")} FROM ${table} ORDER BY id`).all();
  if (!rows.length) continue;
  out += `\n-- ${table} (${rows.length})\n`;
  for (const r of rows) {
    const vals = cols.map((c) => q(r[c])).join(", ");
    out += `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${vals});\n`;
  }
  // Reset the identity sequence so future inserts don't collide.
  out += `SELECT setval(pg_get_serial_sequence('${table}', 'id'), (SELECT COALESCE(MAX(id), 1) FROM ${table}));\n`;
}

out += "\nCOMMIT;\n";

mkdirSync(path.join(root, "supabase"), { recursive: true });
writeFileSync(path.join(root, "supabase", "seed.sql"), out, "utf8");
console.log("Wrote supabase/seed.sql");
