"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProductImage } from "./ProductImage";
import { formatPrice } from "@/lib/format";
import type { Product, Category } from "@/lib/types";
import { ArrowRight } from "./icons";

const UNITS = ["шт", "мешок", "м²", "м³", "лист", "рулон", "упак", "канистра", "ведро", "кг", "т", "м.п.", "пачка"];

export function ProductForm({
  categories,
  initial,
}: {
  categories: Category[];
  initial?: Product;
}) {
  const router = useRouter();
  const editing = !!initial;
  const iconBySlug = new Map<number, string>();
  for (const c of categories) iconBySlug.set(c.id, c.icon);

  const [f, setF] = useState({
    name: initial?.name ?? "",
    sku: initial?.sku ?? "",
    category_id: initial?.category_id ? String(initial.category_id) : "",
    price: initial?.price ? String(initial.price) : "",
    old_price: initial?.old_price ? String(initial.old_price) : "",
    unit: initial?.unit ?? "шт",
    stock: initial?.stock != null ? String(initial.stock) : "0",
    image: initial?.image ?? "",
    description: initial?.description ?? "",
    featured: initial?.featured === 1,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof f>(key: K, value: (typeof f)[K]) {
    setF((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!f.name.trim()) return setError("Укажите название товара");
    setLoading(true);

    const payload = {
      ...f,
      price: Number(f.price) || 0,
      old_price: f.old_price ? Number(f.old_price) : null,
      stock: Number(f.stock) || 0,
      category_id: f.category_id ? Number(f.category_id) : null,
    };

    const url = editing ? `/api/products/${initial!.id}` : "/api/products";
    const res = await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Ошибка сохранения");
      setLoading(false);
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  const previewIcon = f.category_id ? iconBySlug.get(Number(f.category_id)) ?? "tool" : "tool";

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <fieldset className="rounded-2xl border border-line bg-paper p-6">
          <legend className="px-2 font-display text-sm font-semibold tracking-tight text-ink">Основное</legend>
          <div className="space-y-4">
            <div>
              <label className="label">Название *</label>
              <input className="field" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Керамогранит фасадный 600×600, 10 мм" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Артикул</label>
                <input className="field" value={f.sku} onChange={(e) => set("sku", e.target.value)} placeholder="ФС-1001" />
              </div>
              <div>
                <label className="label">Категория</label>
                <select className="field cursor-pointer" value={f.category_id} onChange={(e) => set("category_id", e.target.value)}>
                  <option value="">— без категории —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Описание</label>
              <textarea className="field min-h-28 resize-y" value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="Характеристики и применение товара…" />
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded-2xl border border-line bg-paper p-6">
          <legend className="px-2 font-display text-sm font-semibold tracking-tight text-ink">Цена и наличие</legend>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="label">Цена, ₸ *</label>
              <input className="field nums" inputMode="numeric" value={f.price} onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))} placeholder="2150" />
            </div>
            <div>
              <label className="label">Старая цена, ₸</label>
              <input className="field nums" inputMode="numeric" value={f.old_price} onChange={(e) => set("old_price", e.target.value.replace(/\D/g, ""))} placeholder="—" />
            </div>
            <div>
              <label className="label">Ед. измерения</label>
              <select className="field cursor-pointer" value={f.unit} onChange={(e) => set("unit", e.target.value)}>
                {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Остаток</label>
              <input className="field nums" inputMode="numeric" value={f.stock} onChange={(e) => set("stock", e.target.value.replace(/\D/g, ""))} placeholder="0" />
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded-2xl border border-line bg-paper p-6">
          <legend className="px-2 font-display text-sm font-semibold tracking-tight text-ink">Изображение</legend>
          <label className="label">Ссылка на фото (URL)</label>
          <input className="field" value={f.image} onChange={(e) => set("image", e.target.value)} placeholder="https://… (необязательно)" />
          <p className="mt-1.5 text-xs text-muted">Если оставить пустым — покажем фирменную заглушку.</p>

          <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl border border-line p-3 hover:bg-paper-2">
            <input type="checkbox" className="h-4 w-4 accent-ink" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} />
            <span className="text-sm font-medium text-ink">Показывать в «Хитах продаж» на главной</span>
          </label>
        </fieldset>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Сохраняем…" : editing ? "Сохранить изменения" : "Создать товар"}
          </button>
          <Link href="/admin/products" className="btn-ghost">Отмена</Link>
        </div>
      </div>

      {/* Live preview */}
      <aside className="lg:sticky lg:top-8 lg:self-start">
        <p className="mb-3 text-[13px] font-medium text-muted">Предпросмотр</p>
        <div className="card overflow-hidden">
          <div className="aspect-square border-b border-line">
            <ProductImage image={f.image} name={f.name || "Товар"} icon={previewIcon} />
          </div>
          <div className="p-4">
            <div className="text-[12px] font-medium text-muted">
              {categories.find((c) => String(c.id) === f.category_id)?.name ?? "Без категории"}
            </div>
            <div className="mt-1 text-sm font-semibold text-ink">{f.name || "Название товара"}</div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="nums font-display text-xl font-bold text-ink">{formatPrice(Number(f.price) || 0)}</span>
              <span className="text-xs text-muted">за {f.unit}</span>
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}
