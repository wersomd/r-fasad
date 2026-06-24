"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { ProductImage } from "@/components/ProductImage";
import { formatPrice } from "@/lib/format";
import { Cart, Trash, Plus, Minus, ArrowRight } from "@/components/icons";

export default function CartPage() {
  const { lines, subtotal, setQty, remove, count, ready } = useCart();

  if (!ready) return <div className="mx-auto max-w-7xl px-6 py-20" />;

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center">
        <span className="grid h-20 w-20 place-items-center border border-line bg-paper-2 text-muted">
          <Cart className="h-9 w-9" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-bold uppercase tracking-tight text-ink">Корзина пуста</h1>
        <p className="mt-2 text-muted">Добавьте товары из каталога, чтобы оформить заказ.</p>
        <Link href="/catalog" className="btn-primary mt-7">
          Перейти в каталог <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-ink md:text-4xl">
        Корзина <span className="nums text-muted">· {count}</span>
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Lines */}
        <div className="divide-y divide-line border-y border-line">
          {lines.map((l) => (
            <div key={l.id} className="flex gap-4 py-4">
              <Link href={`/product/${l.id}`} className="h-24 w-24 shrink-0 border border-line">
                <ProductImage image={l.image} name={l.name} iconClassName="h-9 w-9" />
              </Link>

              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/product/${l.id}`} className="text-sm font-semibold leading-snug text-ink hover:text-brand-700">
                    {l.name}
                  </Link>
                  <button onClick={() => remove(l.id)} className="shrink-0 text-muted hover:text-brand-700" aria-label="Удалить">
                    <Trash className="h-5 w-5" />
                  </button>
                </div>
                <div className="nums mt-1 text-sm text-muted">{formatPrice(l.price)} / {l.unit}</div>

                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex h-10 items-stretch border border-line">
                    <button onClick={() => setQty(l.id, l.qty - 1)} className="grid w-9 place-items-center hover:bg-paper-2" aria-label="Меньше">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="nums grid w-11 place-items-center border-x border-line text-sm font-semibold">{l.qty}</span>
                    <button onClick={() => setQty(l.id, l.qty + 1)} className="grid w-9 place-items-center hover:bg-paper-2" aria-label="Больше">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="nums font-display text-lg font-bold text-ink">{formatPrice(l.price * l.qty)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-44 lg:self-start">
          <div className="border border-line bg-paper-2 p-6">
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-ink">Итого</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Товары ({count})</dt>
                <dd className="nums font-semibold text-ink">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Доставка</dt>
                <dd className="text-ink">рассчитается менеджером</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <span className="font-display text-sm uppercase tracking-wide text-muted">К оплате</span>
              <span className="nums font-display text-2xl font-bold text-ink">{formatPrice(subtotal)}</span>
            </div>
            <Link href="/checkout" className="btn-primary mt-5 w-full">
              Оформить заказ <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/catalog" className="mt-3 block text-center text-sm font-semibold text-ink-soft hover:text-brand-700">
              Продолжить покупки
            </Link>
            <p className="mt-4 text-center text-xs text-muted">Оплата при получении. Онлайн-оплата не требуется.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
