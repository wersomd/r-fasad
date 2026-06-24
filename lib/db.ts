import postgres from "postgres";
import type {
  Category,
  Product,
  ProductWithCategory,
  Order,
  OrderItem,
  OrderWithItems,
  OrderStatus,
} from "./types";

// ---------------------------------------------------------------------------
// Connection — Supabase Postgres via postgres.js.
// Cached on globalThis so Next.js hot reloads / serverless warm starts reuse it.
//
// Use the Supabase connection POOLER (port 6543, transaction mode) for Vercel.
// `prepare: false` is REQUIRED with the transaction pooler (pgbouncer) because it
// does not support prepared statements.
// ---------------------------------------------------------------------------
const g = globalThis as unknown as { __sg_sql?: ReturnType<typeof postgres> };

function createClient(): ReturnType<typeof postgres> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local (local) and Vercel env (prod).",
    );
  }

  const base = { prepare: false, idle_timeout: 20, max: 10 } as const;

  // Parse the URL by hand so a password with unescaped special characters
  // (@ $ ! …) — common when pasting a Supabase password straight into the URI —
  // still works without manual percent-encoding. The host comes after the LAST
  // "@", the user/password split on the FIRST ":".
  const m = url.match(/^postgres(?:ql)?:\/\/([^@]*?):(.*)@([^/?]+)(?:\/([^?]*))?/i);
  if (!m) {
    return postgres(url, base);
  }

  const user = m[1];
  const password = m[2]; // literal password, may contain @ $ ! etc.
  const hostPort = m[3];
  const database = m[4] || "postgres";
  const lastColon = hostPort.lastIndexOf(":");
  const host = lastColon > -1 ? hostPort.slice(0, lastColon) : hostPort;
  const port = lastColon > -1 ? Number(hostPort.slice(lastColon + 1)) : 5432;
  const isLocal = /^(localhost|127\.|0\.0\.0\.0|\[?::1)/.test(host);

  return postgres({
    host,
    port,
    user,
    password,
    database,
    ssl: isLocal ? false : "require", // Supabase requires TLS; local Docker doesn't
    ...base,
  });
}

export const sql: ReturnType<typeof postgres> = g.__sg_sql ?? (g.__sg_sql = createClient());

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
export function slugify(input: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
    з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c",
    ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu",
    я: "ya",
  };
  return input
    .toLowerCase()
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "tovar";
}

type Row = Record<string, unknown>;

// Copy each row into a plain object and normalise Date columns (created_at) to
// ISO strings, matching the `string` types in lib/types.ts and keeping React
// Server Component serialization happy.
const toPlain = <T>(row: Row): T => {
  const out: Row = {};
  for (const k in row) {
    const v = row[k];
    out[k] = v instanceof Date ? v.toISOString() : v;
  }
  return out as T;
};
const list = <T>(rows: readonly Row[]): T[] => rows.map((r) => toPlain<T>(r));
const opt = <T>(rows: readonly Row[]): T | undefined =>
  rows[0] ? toPlain<T>(rows[0]) : undefined;

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
export async function getCategories(): Promise<Category[]> {
  return list<Category>(await sql`SELECT * FROM categories ORDER BY sort, name`);
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  return opt<Category>(await sql`SELECT * FROM categories WHERE slug = ${slug}`);
}

export async function getCategoryById(id: number): Promise<Category | undefined> {
  return opt<Category>(await sql`SELECT * FROM categories WHERE id = ${id}`);
}

export async function getCategoriesWithCounts(): Promise<(Category & { count: number })[]> {
  return list<Category & { count: number }>(
    await sql`
      SELECT c.*,
        (SELECT COUNT(*)::int FROM products p WHERE p.category_id = c.id) AS count
      FROM categories c ORDER BY c.sort, c.name`,
  );
}

export async function createCategory(data: {
  name: string;
  description?: string;
  icon?: string;
  sort?: number;
}): Promise<number> {
  const slug = slugify(data.name) + "-" + Date.now().toString(36).slice(-4);
  const rows = await sql`
    INSERT INTO categories (slug, name, description, icon, sort)
    VALUES (${slug}, ${data.name}, ${data.description ?? ""}, ${data.icon ?? ""}, ${data.sort ?? 0})
    RETURNING id`;
  return Number(rows[0].id);
}

export async function updateCategory(
  id: number,
  data: { name: string; description?: string; icon?: string; sort?: number },
): Promise<void> {
  await sql`
    UPDATE categories
    SET name = ${data.name}, description = ${data.description ?? ""},
        icon = ${data.icon ?? ""}, sort = ${data.sort ?? 0}
    WHERE id = ${id}`;
}

export async function deleteCategory(id: number): Promise<void> {
  await sql`DELETE FROM categories WHERE id = ${id}`;
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
export async function getProducts(opts: {
  categorySlug?: string;
  search?: string;
  featured?: boolean;
  sort?: "new" | "price-asc" | "price-desc" | "name";
  limit?: number;
} = {}): Promise<ProductWithCategory[]> {
  const conds: ReturnType<typeof sql>[] = [];
  if (opts.categorySlug) conds.push(sql`c.slug = ${opts.categorySlug}`);
  if (opts.search) {
    const like = `%${opts.search}%`;
    conds.push(sql`(p.name ILIKE ${like} OR p.description ILIKE ${like})`);
  }
  if (opts.featured) conds.push(sql`p.featured = 1`);

  let where = sql``;
  conds.forEach((c, i) => {
    where = i === 0 ? sql`WHERE ${c}` : sql`${where} AND ${c}`;
  });

  let orderBy = sql`p.created_at DESC, p.id DESC`;
  if (opts.sort === "price-asc") orderBy = sql`p.price ASC`;
  else if (opts.sort === "price-desc") orderBy = sql`p.price DESC`;
  else if (opts.sort === "name") orderBy = sql`p.name ASC`;

  const limit = opts.limit ? sql`LIMIT ${opts.limit}` : sql``;

  const rows = await sql`
    SELECT p.*, c.name AS category_name, c.slug AS category_slug
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ${where}
    ORDER BY ${orderBy}
    ${limit}`;
  return list<ProductWithCategory>(rows);
}

export async function getProductById(id: number): Promise<ProductWithCategory | undefined> {
  return opt<ProductWithCategory>(
    await sql`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ${id}`,
  );
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (!ids.length) return [];
  return list<Product>(await sql`SELECT * FROM products WHERE id IN ${sql(ids)}`);
}

export async function getRelatedProducts(
  categoryId: number | null,
  excludeId: number,
  limit = 4,
): Promise<ProductWithCategory[]> {
  if (!categoryId) return [];
  return list<ProductWithCategory>(
    await sql`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.category_id = ${categoryId} AND p.id != ${excludeId}
      ORDER BY RANDOM() LIMIT ${limit}`,
  );
}

export interface ProductInput {
  name: string;
  category_id: number | null;
  price: number;
  old_price: number | null;
  unit: string;
  stock: number;
  image: string;
  description: string;
  featured: boolean;
  sku?: string;
}

export async function createProduct(data: ProductInput): Promise<number> {
  const rows = await sql`
    INSERT INTO products
      (sku, name, slug, category_id, price, old_price, unit, stock, image, description, featured)
    VALUES (${data.sku ?? ""}, ${data.name}, ${slugify(data.name)}, ${data.category_id},
            ${data.price}, ${data.old_price}, ${data.unit}, ${data.stock}, ${data.image},
            ${data.description}, ${data.featured ? 1 : 0})
    RETURNING id`;
  return Number(rows[0].id);
}

export async function updateProduct(id: number, data: ProductInput): Promise<void> {
  await sql`
    UPDATE products SET
      sku = ${data.sku ?? ""}, name = ${data.name}, slug = ${slugify(data.name)},
      category_id = ${data.category_id}, price = ${data.price}, old_price = ${data.old_price},
      unit = ${data.unit}, stock = ${data.stock}, image = ${data.image},
      description = ${data.description}, featured = ${data.featured ? 1 : 0}
    WHERE id = ${id}`;
}

export async function deleteProduct(id: number): Promise<void> {
  await sql`DELETE FROM products WHERE id = ${id}`;
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
export interface OrderInput {
  customer_name: string;
  phone: string;
  address?: string;
  comment?: string;
  items: { product_id: number; qty: number }[];
}

export async function createOrder(input: OrderInput): Promise<{ id: number; total: number }> {
  const products = await getProductsByIds(input.items.map((i) => i.product_id));
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines = input.items
    .map((i) => ({ product: byId.get(i.product_id), qty: i.qty }))
    .filter((l): l is { product: Product; qty: number } => !!l.product && l.qty > 0);

  const total = lines.reduce((s, l) => s + l.product.price * l.qty, 0);

  const id = await sql.begin(async (tx) => {
    const [order] = await tx`
      INSERT INTO orders (customer_name, phone, address, comment, total)
      VALUES (${input.customer_name}, ${input.phone}, ${input.address ?? ""},
              ${input.comment ?? ""}, ${total})
      RETURNING id`;
    const orderId = Number(order.id);
    for (const l of lines) {
      await tx`
        INSERT INTO order_items (order_id, product_id, name, price, qty, unit)
        VALUES (${orderId}, ${l.product.id}, ${l.product.name}, ${l.product.price}, ${l.qty}, ${l.product.unit})`;
    }
    return orderId;
  });

  return { id: Number(id), total };
}

export async function getOrders(): Promise<Order[]> {
  return list<Order>(await sql`SELECT * FROM orders ORDER BY created_at DESC, id DESC`);
}

export async function getOrderById(id: number): Promise<OrderWithItems | undefined> {
  const order = opt<Order>(await sql`SELECT * FROM orders WHERE id = ${id}`);
  if (!order) return undefined;
  const items = list<OrderItem>(
    await sql`SELECT * FROM order_items WHERE order_id = ${id} ORDER BY id`,
  );
  return { ...order, items };
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<void> {
  await sql`UPDATE orders SET status = ${status} WHERE id = ${id}`;
}

// ---------------------------------------------------------------------------
// Dashboard stats
// ---------------------------------------------------------------------------
export async function getStats() {
  const [pr, ca, or, no, rev, ls] = await Promise.all([
    sql`SELECT COUNT(*)::int AS c FROM products`,
    sql`SELECT COUNT(*)::int AS c FROM categories`,
    sql`SELECT COUNT(*)::int AS c FROM orders`,
    sql`SELECT COUNT(*)::int AS c FROM orders WHERE status = 'new'`,
    sql`SELECT COALESCE(SUM(total), 0)::bigint AS s FROM orders WHERE status != 'cancelled'`,
    sql`SELECT COUNT(*)::int AS c FROM products WHERE stock <= 5`,
  ]);
  return {
    products: Number(pr[0].c),
    categories: Number(ca[0].c),
    orders: Number(or[0].c),
    newOrders: Number(no[0].c),
    revenue: Number(rev[0].s),
    lowStock: Number(ls[0].c),
  };
}
