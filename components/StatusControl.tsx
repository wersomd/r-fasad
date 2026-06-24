"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types";

const ORDER: OrderStatus[] = ["new", "processing", "done", "cancelled"];

export function StatusControl({ orderId, current }: { orderId: number; current: OrderStatus }) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(current);
  const [saving, setSaving] = useState<OrderStatus | null>(null);

  async function change(next: OrderStatus) {
    if (next === status) return;
    setSaving(next);
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setSaving(null);
    if (res.ok) {
      setStatus(next);
      router.refresh();
    } else {
      alert("Не удалось изменить статус");
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {ORDER.map((s) => {
        const active = s === status;
        return (
          <button
            key={s}
            onClick={() => change(s)}
            disabled={!!saving}
            className={`btn btn-sm border px-4 py-2.5 transition-colors ${
              active
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-line bg-paper text-ink-soft hover:border-ink"
            }`}
          >
            {saving === s ? "…" : ORDER_STATUS_LABELS[s]}
          </button>
        );
      })}
    </div>
  );
}
