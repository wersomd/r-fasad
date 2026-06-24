import { getCategoriesWithCounts } from "@/lib/db";
import { CategoriesManager } from "@/components/CategoriesManager";

export default async function AdminCategoriesPage() {
  const categories = await getCategoriesWithCounts();

  return (
    <div className="px-5 py-8 md:px-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Категории</h1>
        <p className="mt-1 text-sm text-muted">
          Всего: <span className="nums font-semibold text-ink">{categories.length}</span>
        </p>
      </header>
      <CategoriesManager categories={categories} />
    </div>
  );
}
