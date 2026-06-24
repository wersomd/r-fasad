import type { Metadata } from "next";
import Link from "next/link";
import { getCategoriesWithCounts, getProducts, getCategoryBySlug } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import { SortSelect } from "@/components/SortSelect";
import { CategoryIcon, Search } from "@/components/icons";

type SP = { category?: string; search?: string; sort?: string };

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SP>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const cat = sp.category ? await getCategoryBySlug(sp.category) : undefined;

  const title = sp.search
    ? `Поиск: ${sp.search}`
    : cat
      ? cat.name
      : "Каталог фасадных материалов";
  const description = cat?.description?.trim()
    || "Каталог фасадных материалов R-Fasad в Шымкенте: вентфасады, керамогранит, композит, клинкер, HPL, металлокассеты и крепёж.";

  return {
    title,
    description,
    alternates: { canonical: sp.category ? `/catalog?category=${sp.category}` : "/catalog" },
    openGraph: { title: `${title} · R-Fasad`, description },
  };
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const categories = await getCategoriesWithCounts();
  const iconBySlug = new Map(categories.map((c) => [c.slug, c.icon]));

  const sort = (["new", "price-asc", "price-desc", "name"].includes(sp.sort ?? "")
    ? sp.sort
    : "new") as "new" | "price-asc" | "price-desc" | "name";

  const products = await getProducts({
    categorySlug: sp.category,
    search: sp.search,
    sort,
  });

  const activeCat = categories.find((c) => c.slug === sp.category);
  const title = sp.search
    ? `Поиск: «${sp.search}»`
    : activeCat
      ? activeCat.name
      : "Все товары";

  const totalCount = categories.reduce((s, c) => s + c.count, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      {/* breadcrumb */}
      <nav className="mb-5 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-brand-700">Главная</Link>
        <span>/</span>
        <Link href="/catalog" className="hover:text-brand-700">Каталог</Link>
        {activeCat && (<><span>/</span><span className="text-ink">{activeCat.name}</span></>)}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-44 lg:self-start">
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-ink">Категории</h2>
          <ul className="mt-3 space-y-px">
            <li>
              <Link
                href="/catalog"
                className={`flex items-center justify-between px-3 py-2.5 text-sm transition-colors ${
                  !sp.category && !sp.search
                    ? "bg-ink font-semibold text-white"
                    : "text-ink-soft hover:bg-paper-2"
                }`}
              >
                <span>Все товары</span>
                <span className="nums text-xs opacity-70">{totalCount}</span>
              </Link>
            </li>
            {categories.map((c) => {
              const active = c.slug === sp.category;
              return (
                <li key={c.slug}>
                  <Link
                    href={`/catalog?category=${c.slug}`}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 text-sm transition-colors ${
                      active ? "bg-ink font-semibold text-white" : "text-ink-soft hover:bg-paper-2"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <CategoryIcon name={c.icon} className={`h-4 w-4 ${active ? "text-brand-500" : "text-brand-600"}`} />
                      {c.name}
                    </span>
                    <span className="nums text-xs opacity-70">{c.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 rounded-2xl border border-line bg-paper p-4">
            <p className="text-[13px] font-medium text-muted">Нужна консультация?</p>
            <a href="tel:+77077983316" className="mt-1 block font-display text-lg font-semibold tracking-tight text-ink">8 707 798 3316</a>
            <a href="https://wa.me/77077983316" target="_blank" rel="noopener" className="mt-1 inline-block text-sm font-medium text-ink hover:text-muted">Написать в WhatsApp →</a>
          </div>
        </aside>

        {/* Results */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <h1 className="font-display text-3xl font-bold uppercase leading-none tracking-tight text-ink md:text-4xl">
                {title}
              </h1>
              <p className="mt-2 text-sm text-muted">
                Найдено товаров: <span className="nums font-semibold text-ink">{products.length}</span>
              </p>
            </div>
            <SortSelect current={sort} />
          </div>

          {products.length === 0 ? (
            <div className="mt-16 flex flex-col items-center text-center">
              <span className="grid h-16 w-16 place-items-center bg-paper-3 text-muted">
                <Search className="h-7 w-7" />
              </span>
              <p className="mt-4 font-display text-xl font-semibold uppercase text-ink">Ничего не найдено</p>
              <p className="mt-1 text-sm text-muted">Попробуйте изменить запрос или выбрать другую категорию.</p>
              <Link href="/catalog" className="btn-ghost mt-5">Сбросить фильтры</Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} p={p} icon={iconBySlug.get(p.category_slug ?? "")} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
