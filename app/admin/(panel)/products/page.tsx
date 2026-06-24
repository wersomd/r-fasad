import Link from "next/link";
import { getProducts, getCategories } from "@/lib/db";
import { ProductImage } from "@/components/ProductImage";
import { DeleteButton } from "@/components/DeleteButton";
import { formatPrice } from "@/lib/format";
import { Plus, Pencil, Star } from "@/components/icons";

export default async function AdminProductsPage() {
  const products = await getProducts({ sort: "name" });
  const categories = await getCategories();
  const iconBySlug = new Map(categories.map((c) => [c.slug, c.icon]));

  return (
    <div className="px-5 py-8 md:px-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Товары</h1>
          <p className="mt-1 text-sm text-muted">
            Всего: <span className="nums font-semibold text-ink">{products.length}</span>
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="h-5 w-5" /> Добавить товар
        </Link>
      </header>

      <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-line bg-paper-2 text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-semibold">Товар</th>
              <th className="px-4 py-3 font-semibold">Категория</th>
              <th className="px-4 py-3 text-right font-semibold">Цена</th>
              <th className="px-4 py-3 text-right font-semibold">Остаток</th>
              <th className="px-4 py-3 text-right font-semibold">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-paper-2">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line">
                      <ProductImage image={p.image} name={p.name} icon={iconBySlug.get(p.category_slug ?? "") ?? "facade"} iconClassName="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold text-ink">
                        {p.name}
                        {p.featured === 1 && <Star className="h-3.5 w-3.5 fill-brand-500 text-brand-500" />}
                      </div>
                      <div className="text-xs text-muted">{p.sku}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-ink-soft">{p.category_name ?? "—"}</td>
                <td className="nums px-4 py-3 text-right font-bold text-ink">{formatPrice(p.price)}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`nums font-semibold ${p.stock <= 0 ? "text-brand-700" : p.stock <= 5 ? "text-amber-600" : "text-ink"}`}>
                    {p.stock}
                  </span>
                  <span className="text-xs text-muted"> {p.unit}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                      title="Редактировать"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <DeleteButton url={`/api/products/${p.id}`} confirmText={`Удалить «${p.name}»?`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
