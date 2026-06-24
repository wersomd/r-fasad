import type { ProductInput } from "@/lib/db";

type Parsed<T> = { value: T } | { error: string };

export function parseProductBody(body: unknown): Parsed<ProductInput> {
  if (!body || typeof body !== "object") return { error: "Пустое тело запроса" };
  const b = body as Record<string, unknown>;

  const name = String(b.name ?? "").trim();
  if (!name) return { error: "Укажите название товара" };

  const price = Math.max(0, Math.round(Number(b.price) || 0));
  const stock = Math.max(0, Math.round(Number(b.stock) || 0));
  const oldPriceRaw = Number(b.old_price);
  const old_price = b.old_price !== "" && b.old_price != null && oldPriceRaw > 0
    ? Math.round(oldPriceRaw)
    : null;
  const categoryRaw = Number(b.category_id);
  const category_id = Number.isFinite(categoryRaw) && categoryRaw > 0 ? categoryRaw : null;

  return {
    value: {
      name,
      category_id,
      price,
      old_price,
      unit: String(b.unit ?? "шт").trim() || "шт",
      stock,
      image: String(b.image ?? "").trim(),
      description: String(b.description ?? "").trim(),
      featured: Boolean(b.featured),
      sku: String(b.sku ?? "").trim(),
    },
  };
}
