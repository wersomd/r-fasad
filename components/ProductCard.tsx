import Link from "next/link";
import { ProductImage } from "./ProductImage";
import { QuickAdd } from "./AddToCart";
import { formatPrice } from "@/lib/format";
import type { ProductWithCategory } from "@/lib/types";

export function ProductCard({ p, icon }: { p: ProductWithCategory; icon?: string }) {
  const out = p.stock <= 0;
  const low = p.stock > 0 && p.stock <= 5;
  const discount =
    p.old_price && p.old_price > p.price
      ? Math.round((1 - p.price / p.old_price) * 100)
      : 0;

  return (
    <div className="card group flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-[0_24px_60px_-32px_rgba(0,0,0,0.35)]">
      <Link href={`/product/${p.id}`} className="relative block aspect-square overflow-hidden rounded-t-[var(--radius-card)]">
        <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          <ProductImage image={p.image} name={p.name} icon={icon ?? "facade"} />
        </div>
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-white">
              −{discount}%
            </span>
          )}
          {out && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink backdrop-blur">
              Нет в наличии
            </span>
          )}
          {low && !out && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink backdrop-blur">
              Осталось мало
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {p.category_name && (
          <span className="mb-1.5 text-[12px] font-medium text-muted">
            {p.category_name}
          </span>
        )}
        <Link href={`/product/${p.id}`} className="line-clamp-2 text-[15px] font-medium leading-snug text-ink transition-colors hover:text-muted">
          {p.name}
        </Link>

        <div className="mt-auto flex items-end justify-between gap-2 pt-5">
          <div>
            {p.old_price && p.old_price > p.price && (
              <div className="nums text-xs text-muted line-through">{formatPrice(p.old_price)}</div>
            )}
            <div className="nums font-display text-[19px] font-semibold leading-none text-ink">
              {formatPrice(p.price)}
            </div>
            <div className="mt-1.5 text-xs text-muted">за {p.unit}</div>
          </div>
          <QuickAdd
            product={{ id: p.id, name: p.name, price: p.price, unit: p.unit, image: p.image, stock: p.stock }}
          />
        </div>
      </div>
    </div>
  );
}
