import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types";

const STYLES: Record<OrderStatus, string> = {
  new: "border-brand-600 bg-brand-50 text-brand-700",
  processing: "border-amber-500 bg-amber-50 text-amber-700",
  done: "border-emerald-600 bg-emerald-50 text-emerald-700",
  cancelled: "border-stone-300 bg-paper-3 text-muted",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`chip ${STYLES[status] ?? STYLES.new}`}>
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}
