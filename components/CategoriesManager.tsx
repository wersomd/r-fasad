"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CategoryIcon, CATEGORY_ICON_OPTIONS, Plus, Pencil, Trash, Check } from "./icons";
import type { Category } from "@/lib/types";

type CatWithCount = Category & { count: number };

const EMPTY = { name: "", icon: "facade", sort: "0", description: "" };

export function CategoriesManager({ categories }: { categories: CatWithCount[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function startEdit(c: CatWithCount) {
    setEditingId(c.id);
    setForm({ name: c.name, icon: c.icon || "facade", sort: String(c.sort), description: c.description });
    setError(null);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setEditingId(null);
    setForm({ ...EMPTY });
    setError(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Укажите название");
    setLoading(true);
    setError(null);

    const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sort: Number(form.sort) || 0 }),
    });
    setLoading(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error ?? "Ошибка сохранения");
      return;
    }
    reset();
    router.refresh();
  }

  async function remove(c: CatWithCount) {
    if (!confirm(`Удалить категорию «${c.name}»? Товары останутся без категории.`)) return;
    const res = await fetch(`/api/categories/${c.id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === c.id) reset();
      router.refresh();
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
      {/* Form */}
      <div className="lg:sticky lg:top-8 lg:self-start">
        <form onSubmit={save} className="rounded-2xl border border-line bg-paper p-6">
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">
            {editingId ? "Редактирование категории" : "Новая категория"}
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label">Название *</label>
              <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Вентилируемые фасады" />
            </div>
            <div>
              <label className="label">Описание</label>
              <textarea className="field min-h-20 resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="label">Порядок</label>
              <input className="field nums" inputMode="numeric" value={form.sort} onChange={(e) => setForm({ ...form, sort: e.target.value.replace(/\D/g, "") })} />
            </div>
            <div>
              <label className="label">Иконка</label>
              <div className="grid grid-cols-4 gap-2">
                {CATEGORY_ICON_OPTIONS.map((ic) => (
                  <button
                    type="button"
                    key={ic}
                    onClick={() => setForm({ ...form, icon: ic })}
                    className={`grid h-12 place-items-center rounded-lg border transition-colors ${
                      form.icon === ic ? "border-ink bg-paper-3 text-ink" : "border-line text-muted hover:border-ink"
                    }`}
                  >
                    <CategoryIcon name={ic} className="h-5 w-5" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}

          <div className="mt-5 flex gap-2">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {editingId ? <><Check className="h-5 w-5" /> Сохранить</> : <><Plus className="h-5 w-5" /> Добавить</>}
            </button>
            {editingId && <button type="button" onClick={reset} className="btn-ghost">Отмена</button>}
          </div>
        </form>
      </div>

      {/* List */}
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center gap-4 px-4 py-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-paper-3 text-ink">
              <CategoryIcon name={c.icon} className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-ink">{c.name}</div>
              <div className="truncate text-xs text-muted">{c.description || "—"}</div>
            </div>
            <span className="nums hidden shrink-0 text-sm text-muted sm:block">{c.count} тов.</span>
            <div className="flex shrink-0 items-center gap-2">
              <button onClick={() => startEdit(c)} className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-ink hover:text-ink" title="Редактировать">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => remove(c)} className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-red-400 hover:bg-red-50 hover:text-red-600" title="Удалить">
                <Trash className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
