import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { mkdirSync } from "node:fs";
import path from "node:path";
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
// Connection (cached across Next.js hot reloads via globalThis)
// ---------------------------------------------------------------------------
const DB_PATH = path.join(process.cwd(), "data", "store.db");

function openDb(): DatabaseSync {
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  const schema = readFileSync(path.join(process.cwd(), "lib", "schema.sql"), "utf8");
  db.exec(schema);
  return db;
}

const g = globalThis as unknown as { __sg_db?: DatabaseSync };
export const db: DatabaseSync = g.__sg_db ?? (g.__sg_db = openDb());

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

const n = (v: number | bigint): number => Number(v);

// node:sqlite returns rows with a null prototype. React Server Components refuse
// to pass null-prototype objects to Client Components ("Only plain objects … can
// be passed"), so copy every row into a real plain object before returning.
const plain = <T>(row: unknown): T => ({ ...(row as Record<string, unknown>) }) as T;
const plainList = <T>(rows: unknown[]): T[] =>
  rows.map((r) => ({ ...(r as Record<string, unknown>) })) as T[];
const plainOpt = <T>(row: unknown): T | undefined =>
  row ? plain<T>(row) : undefined;

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
export function getCategories(): Category[] {
  return plainList<Category>(
    db.prepare("SELECT * FROM categories ORDER BY sort, name").all(),
  );
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return plainOpt<Category>(
    db.prepare("SELECT * FROM categories WHERE slug = ?").get(slug),
  );
}

export function getCategoryById(id: number): Category | undefined {
  return plainOpt<Category>(
    db.prepare("SELECT * FROM categories WHERE id = ?").get(id),
  );
}

export function getCategoriesWithCounts(): (Category & { count: number })[] {
  return plainList<Category & { count: number }>(
    db
      .prepare(
        `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS count
         FROM categories c ORDER BY c.sort, c.name`,
      )
      .all(),
  );
}

export function createCategory(data: {
  name: string;
  description?: string;
  icon?: string;
  sort?: number;
}): number {
  const res = db
    .prepare(
      "INSERT INTO categories (slug, name, description, icon, sort) VALUES (?, ?, ?, ?, ?)",
    )
    .run(
      slugify(data.name) + "-" + Date.now().toString(36).slice(-4),
      data.name,
      data.description ?? "",
      data.icon ?? "",
      data.sort ?? 0,
    );
  return n(res.lastInsertRowid);
}

export function updateCategory(
  id: number,
  data: { name: string; description?: string; icon?: string; sort?: number },
): void {
  db.prepare(
    "UPDATE categories SET name = ?, description = ?, icon = ?, sort = ? WHERE id = ?",
  ).run(data.name, data.description ?? "", data.icon ?? "", data.sort ?? 0, id);
}

export function deleteCategory(id: number): void {
  db.prepare("DELETE FROM categories WHERE id = ?").run(id);
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
export function getProducts(opts: {
  categorySlug?: string;
  search?: string;
  featured?: boolean;
  sort?: "new" | "price-asc" | "price-desc" | "name";
  limit?: number;
} = {}): ProductWithCategory[] {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (opts.categorySlug) {
    where.push("c.slug = ?");
    params.push(opts.categorySlug);
  }
  if (opts.search) {
    where.push("(p.name LIKE ? OR p.description LIKE ?)");
    params.push(`%${opts.search}%`, `%${opts.search}%`);
  }
  if (opts.featured) {
    where.push("p.featured = 1");
  }

  let orderBy = "p.created_at DESC, p.id DESC";
  if (opts.sort === "price-asc") orderBy = "p.price ASC";
  else if (opts.sort === "price-desc") orderBy = "p.price DESC";
  else if (opts.sort === "name") orderBy = "p.name ASC";

  let sql = `
    SELECT p.*, c.name AS category_name, c.slug AS category_slug
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id`;
  if (where.length) sql += " WHERE " + where.join(" AND ");
  sql += " ORDER BY " + orderBy;
  if (opts.limit) sql += " LIMIT " + opts.limit;

  return plainList<ProductWithCategory>(db.prepare(sql).all(...params));
}

export function getProductById(id: number): ProductWithCategory | undefined {
  const row = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
    )
    .get(id);
  return plainOpt<ProductWithCategory>(row);
}

export function getProductsByIds(ids: number[]): Product[] {
  if (!ids.length) return [];
  const placeholders = ids.map(() => "?").join(",");
  return plainList<Product>(
    db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`).all(...ids),
  );
}

export function getRelatedProducts(
  categoryId: number | null,
  excludeId: number,
  limit = 4,
): ProductWithCategory[] {
  if (!categoryId) return [];
  return plainList<ProductWithCategory>(
    db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p LEFT JOIN categories c ON c.id = p.category_id
         WHERE p.category_id = ? AND p.id != ? ORDER BY RANDOM() LIMIT ?`,
      )
      .all(categoryId, excludeId, limit),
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

export function createProduct(data: ProductInput): number {
  const res = db
    .prepare(
      `INSERT INTO products
        (sku, name, slug, category_id, price, old_price, unit, stock, image, description, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.sku ?? "",
      data.name,
      slugify(data.name),
      data.category_id,
      data.price,
      data.old_price,
      data.unit,
      data.stock,
      data.image,
      data.description,
      data.featured ? 1 : 0,
    );
  return n(res.lastInsertRowid);
}

export function updateProduct(id: number, data: ProductInput): void {
  db.prepare(
    `UPDATE products SET
       sku = ?, name = ?, slug = ?, category_id = ?, price = ?, old_price = ?,
       unit = ?, stock = ?, image = ?, description = ?, featured = ?
     WHERE id = ?`,
  ).run(
    data.sku ?? "",
    data.name,
    slugify(data.name),
    data.category_id,
    data.price,
    data.old_price,
    data.unit,
    data.stock,
    data.image,
    data.description,
    data.featured ? 1 : 0,
    id,
  );
}

export function deleteProduct(id: number): void {
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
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

export function createOrder(input: OrderInput): { id: number; total: number } {
  const products = getProductsByIds(input.items.map((i) => i.product_id));
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines = input.items
    .map((i) => ({ product: byId.get(i.product_id), qty: i.qty }))
    .filter((l): l is { product: Product; qty: number } => !!l.product && l.qty > 0);

  const total = lines.reduce((s, l) => s + l.product.price * l.qty, 0);

  const tx = db.prepare(
    "INSERT INTO orders (customer_name, phone, address, comment, total) VALUES (?, ?, ?, ?, ?)",
  );
  const res = tx.run(
    input.customer_name,
    input.phone,
    input.address ?? "",
    input.comment ?? "",
    total,
  );
  const orderId = n(res.lastInsertRowid);

  const itemStmt = db.prepare(
    "INSERT INTO order_items (order_id, product_id, name, price, qty, unit) VALUES (?, ?, ?, ?, ?, ?)",
  );
  for (const l of lines) {
    itemStmt.run(orderId, l.product.id, l.product.name, l.product.price, l.qty, l.product.unit);
  }

  return { id: orderId, total };
}

export function getOrders(): Order[] {
  return plainList<Order>(
    db.prepare("SELECT * FROM orders ORDER BY created_at DESC, id DESC").all(),
  );
}

export function getOrderById(id: number): OrderWithItems | undefined {
  const order = plainOpt<Order>(
    db.prepare("SELECT * FROM orders WHERE id = ?").get(id),
  );
  if (!order) return undefined;
  const items = plainList<OrderItem>(
    db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(id),
  );
  return { ...order, items };
}

export function updateOrderStatus(id: number, status: OrderStatus): void {
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
}

// ---------------------------------------------------------------------------
// Dashboard stats
// ---------------------------------------------------------------------------
export function getStats() {
  const products = n(
    (db.prepare("SELECT COUNT(*) AS c FROM products").get() as { c: number }).c,
  );
  const categories = n(
    (db.prepare("SELECT COUNT(*) AS c FROM categories").get() as { c: number }).c,
  );
  const orders = n(
    (db.prepare("SELECT COUNT(*) AS c FROM orders").get() as { c: number }).c,
  );
  const newOrders = n(
    (
      db.prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'new'").get() as {
        c: number;
      }
    ).c,
  );
  const revenue = n(
    (
      db
        .prepare("SELECT COALESCE(SUM(total), 0) AS s FROM orders WHERE status != 'cancelled'")
        .get() as { s: number }
    ).s,
  );
  const lowStock = n(
    (
      db.prepare("SELECT COUNT(*) AS c FROM products WHERE stock <= 5").get() as {
        c: number;
      }
    ).c,
  );
  return { products, categories, orders, newOrders, revenue, lowStock };
}
