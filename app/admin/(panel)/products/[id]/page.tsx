import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getProductById } from "@/lib/db";
import { ProductForm } from "@/components/ProductForm";
import { DeleteButton } from "@/components/DeleteButton";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(Number(id));
  if (!product) notFound();
  const categories = await getCategories();

  return (
    <div className="px-5 py-8 md:px-10">
      <nav className="mb-4 flex items-center gap-2 text-xs text-muted">
        <Link href="/admin/products" className="hover:text-brand-700">Товары</Link>
        <span>/</span>
        <span className="text-ink">{product.name}</span>
      </nav>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          Редактирование
        </h1>
        <DeleteButton
          url={`/api/products/${product.id}`}
          confirmText={`Удалить «${product.name}»?`}
          redirectTo="/admin/products"
          className="btn inline-flex gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-100"
          label="Удалить товар"
        />
      </div>
      <ProductForm categories={categories} initial={product} />
    </div>
  );
}
