import Link from "next/link";
import { getCategories } from "@/lib/db";
import { ProductForm } from "@/components/ProductForm";

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div className="px-5 py-8 md:px-10">
      <nav className="mb-4 flex items-center gap-2 text-xs text-muted">
        <Link href="/admin/products" className="hover:text-brand-700">Товары</Link>
        <span>/</span>
        <span className="text-ink">Новый товар</span>
      </nav>
      <h1 className="mb-8 font-display text-3xl font-semibold tracking-tight text-ink">Новый товар</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
