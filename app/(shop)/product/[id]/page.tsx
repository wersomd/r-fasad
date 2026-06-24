import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById, getRelatedProducts, getCategories } from "@/lib/db";
import { ProductImage } from "@/components/ProductImage";
import { ProductCard } from "@/components/ProductCard";
import { AddToCartPanel } from "@/components/AddToCart";
import { formatPrice } from "@/lib/format";
import { Check, Truck, Shield, Tag } from "@/components/icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(Number(id));
  if (!product) return { title: "Товар не найден" };

  const priceLine = `${formatPrice(product.price)} за ${product.unit}`;
  const description =
    product.description?.trim() ||
    `${product.name} — ${priceLine}. Фасадные материалы R-Fasad в Шымкенте.`;

  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      type: "website",
      title: `${product.name} — ${priceLine}`,
      description,
      // Use the product photo when set; otherwise the branded site card is used.
      ...(product.image ? { images: [{ url: product.image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — ${priceLine}`,
      description,
      ...(product.image ? { images: [product.image] } : {}),
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(Number(id));
  if (!product) notFound();

  const categories = await getCategories();
  const iconBySlug = new Map(categories.map((c) => [c.slug, c.icon]));
  const icon = iconBySlug.get(product.category_slug ?? "") ?? "tool";
  const related = await getRelatedProducts(product.category_id, product.id, 4);

  const out = product.stock <= 0;
  const discount =
    product.old_price && product.old_price > product.price
      ? Math.round((1 - product.price / product.old_price) * 100)
      : 0;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.name,
    ...(product.sku ? { sku: product.sku } : {}),
    ...(product.image ? { image: product.image } : {}),
    ...(product.category_name ? { category: product.category_name } : {}),
    brand: { "@type": "Brand", name: "R-Fasad" },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "KZT",
      availability: out
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
    },
  };
  // Escape "<" so admin-entered text can't break out of the <script> tag.
  const jsonLdSafe = JSON.stringify(productJsonLd).replace(/</g, "\\u003c");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSafe }}
      />
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-brand-700">Главная</Link>
        <span>/</span>
        <Link href="/catalog" className="hover:text-brand-700">Каталог</Link>
        {product.category_slug && (
          <>
            <span>/</span>
            <Link href={`/catalog?category=${product.category_slug}`} className="hover:text-brand-700">
              {product.category_name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Image */}
        <div className="relative aspect-square border border-line">
          {discount > 0 && (
            <span className="absolute left-4 top-4 z-10 bg-brand-600 px-3 py-1.5 font-display text-sm font-bold uppercase text-white">
              −{discount}%
            </span>
          )}
          <ProductImage image={product.image} name={product.name} icon={icon} iconClassName="h-28 w-28" />
        </div>

        {/* Info */}
        <div>
          {product.category_name && (
            <Link
              href={`/catalog?category=${product.category_slug}`}
              className="text-xs font-semibold uppercase tracking-wide text-brand-600 hover:text-brand-700"
            >
              {product.category_name}
            </Link>
          )}
          <h1 className="mt-2 font-display text-3xl font-bold uppercase leading-tight tracking-tight text-ink md:text-4xl">
            {product.name}
          </h1>
          {product.sku && <p className="mt-2 text-sm text-muted">Артикул: {product.sku}</p>}

          <div className="mt-6 flex items-end gap-4">
            <span className="nums font-display text-4xl font-bold leading-none text-ink">
              {formatPrice(product.price)}
            </span>
            <span className="pb-1 text-sm text-muted">за {product.unit}</span>
            {product.old_price && product.old_price > product.price && (
              <span className="nums pb-1 text-lg text-muted line-through">
                {formatPrice(product.old_price)}
              </span>
            )}
          </div>

          <div className="mt-4">
            {out ? (
              <span className="chip border-line bg-paper-3 text-muted">Нет в наличии</span>
            ) : (
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <Check className="h-4 w-4" /> В наличии
                <span className="nums font-normal text-muted">· {product.stock} {product.unit}</span>
              </span>
            )}
          </div>

          <div className="mt-7 border-t border-line pt-7">
            <AddToCartPanel
              product={{
                id: product.id,
                name: product.name,
                price: product.price,
                unit: product.unit,
                image: product.image,
                stock: product.stock,
              }}
            />
          </div>

          {/* assurances */}
          <div className="mt-8 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-3">
            <Assurance icon={<Truck className="h-5 w-5" />} title="Замер" text="Выезд на объект" />
            <Assurance icon={<Tag className="h-5 w-5" />} title="Оптом дешевле" text="Скидки на объём" />
            <Assurance icon={<Shield className="h-5 w-5" />} title="Гарантия" text="Сертификат качества" />
          </div>

          {product.description && (
            <div className="mt-8">
              <h2 className="font-display text-sm font-bold uppercase tracking-wide text-ink">Описание</h2>
              <p className="mt-3 leading-relaxed text-ink-soft">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="border-b border-line pb-4 font-display text-2xl font-bold uppercase tracking-tight text-ink md:text-3xl">
            Похожие товары
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} p={p} icon={iconBySlug.get(p.category_slug ?? "")} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Assurance({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-center gap-3 bg-paper p-4">
      <span className="text-brand-600">{icon}</span>
      <div>
        <div className="text-sm font-semibold text-ink">{title}</div>
        <div className="text-xs text-muted">{text}</div>
      </div>
    </div>
  );
}
