"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";
import { ArrowRight, Check } from "@/components/icons";

export default function CheckoutPage() {
  const { lines, subtotal, count, clear, ready } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({ customer_name: "", phone: "", address: "", comment: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.customer_name.trim()) return setError("Укажите имя");
    if (!form.phone.trim()) return setError("Укажите телефон для связи");

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: lines.map((l) => ({ product_id: l.id, qty: l.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Не удалось оформить заказ");
        setLoading(false);
        return;
      }
      clear();
      router.push(`/order-success?id=${data.id}&total=${data.total}`);
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
      setLoading(false);
    }
  }

  if (!ready) return <div className="mx-auto max-w-7xl px-6 py-20" />;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-ink">Корзина пуста</h1>
        <p className="mt-2 text-muted">Добавьте товары перед оформлением заказа.</p>
        <Link href="/catalog" className="btn-primary mt-6">В каталог</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <nav className="mb-5 flex items-center gap-2 text-xs text-muted">
        <Link href="/cart" className="hover:text-brand-700">Корзина</Link>
        <span>/</span>
        <span className="text-ink">Оформление</span>
      </nav>

      <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-ink md:text-4xl">
        Оформление заказа
      </h1>

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Fields */}
        <div className="space-y-6">
          <fieldset className="border border-line p-6">
            <legend className="px-2 font-display text-sm font-bold uppercase tracking-wide text-ink">Контактные данные</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Имя и фамилия *</label>
                <input className="field" value={form.customer_name} onChange={(e) => update("customer_name", e.target.value)} placeholder="Иван Петров" />
              </div>
              <div>
                <label className="label">Телефон *</label>
                <input className="field" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="8 707 000 00 00" inputMode="tel" />
              </div>
            </div>
          </fieldset>

          <fieldset className="border border-line p-6">
            <legend className="px-2 font-display text-sm font-bold uppercase tracking-wide text-ink">Доставка</legend>
            <div className="space-y-4">
              <div>
                <label className="label">Адрес доставки</label>
                <input className="field" value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="Город, улица, дом" />
              </div>
              <div>
                <label className="label">Комментарий к заказу</label>
                <textarea className="field min-h-24 resize-y" value={form.comment} onChange={(e) => update("comment", e.target.value)} placeholder="Удобное время доставки, этаж, нужен ли подъём…" />
              </div>
              <p className="text-xs text-muted">
                Менеджер перезвонит для подтверждения заказа и расчёта доставки. Оплата при получении.
              </p>
            </div>
          </fieldset>

          {error && (
            <div className="border-l-4 border-brand-600 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">
              {error}
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-44 lg:self-start">
          <div className="border border-line bg-paper-2 p-6">
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-ink">Ваш заказ</h2>
            <ul className="mt-4 max-h-64 space-y-3 overflow-auto pr-1">
              {lines.map((l) => (
                <li key={l.id} className="flex justify-between gap-3 text-sm">
                  <span className="text-ink-soft">
                    {l.name}
                    <span className="nums text-muted"> × {l.qty}</span>
                  </span>
                  <span className="nums shrink-0 font-semibold text-ink">{formatPrice(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <span className="font-display text-sm uppercase tracking-wide text-muted">Итого ({count})</span>
              <span className="nums font-display text-2xl font-bold text-ink">{formatPrice(subtotal)}</span>
            </div>
            <button type="submit" disabled={loading} className="btn-primary mt-5 w-full">
              {loading ? "Оформляем…" : <>Подтвердить заказ <ArrowRight className="h-5 w-5" /></>}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
              <Check className="h-3.5 w-3.5 text-emerald-600" /> Без онлайн-оплаты
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
