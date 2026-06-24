"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import type { CartLine } from "@/lib/types";
import { Cart, Check, Plus, Minus } from "./icons";

type AddData = Omit<CartLine, "qty">;

/** Compact add button used on product cards. */
export function QuickAdd({ product }: { product: AddData }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const out = product.stock <= 0;

  function onAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (out) return;
    add(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <button
      onClick={onAdd}
      disabled={out}
      className={`grid h-11 w-11 shrink-0 place-items-center transition-colors ${
        out
          ? "cursor-not-allowed bg-paper-3 text-muted"
          : added
            ? "bg-emerald-600 text-white"
            : "bg-ink text-white hover:bg-brand-600"
      }`}
      aria-label="В корзину"
    >
      {added ? <Check className="h-5 w-5" /> : <Cart className="h-5 w-5" />}
    </button>
  );
}

/** Full quantity stepper + add, used on the product page. */
export function AddToCartPanel({ product }: { product: AddData }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const max = product.stock > 0 ? product.stock : 0;
  const out = max <= 0;

  function change(delta: number) {
    setQty((q) => Math.max(1, Math.min(max || 1, q + delta)));
  }

  function onAdd() {
    if (out) return;
    add(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex h-12 items-stretch border border-line">
        <button onClick={() => change(-1)} disabled={out} className="grid w-11 place-items-center text-ink hover:bg-paper-2 disabled:opacity-40" aria-label="Меньше">
          <Minus className="h-4 w-4" />
        </button>
        <input
          value={qty}
          onChange={(e) => {
            const v = parseInt(e.target.value.replace(/\D/g, ""), 10);
            setQty(Number.isNaN(v) ? 1 : Math.max(1, Math.min(max || 1, v)));
          }}
          className="nums w-14 border-x border-line text-center text-base font-semibold outline-none"
          inputMode="numeric"
        />
        <button onClick={() => change(1)} disabled={out} className="grid w-11 place-items-center text-ink hover:bg-paper-2 disabled:opacity-40" aria-label="Больше">
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <button
        onClick={onAdd}
        disabled={out}
        className={`btn h-12 flex-1 min-w-[200px] px-6 text-white transition-colors ${
          out ? "cursor-not-allowed bg-paper-3 !text-muted" : added ? "bg-emerald-600" : "bg-brand-600 hover:bg-brand-700"
        }`}
      >
        {out ? (
          "Нет в наличии"
        ) : added ? (
          <><Check className="h-5 w-5" /> Добавлено</>
        ) : (
          <><Cart className="h-5 w-5" /> В корзину</>
        )}
      </button>
    </div>
  );
}
