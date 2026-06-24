import Link from "next/link";
import { getOrders } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/format";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { Cart, ArrowRight } from "@/components/icons";

export default async function AdminOrdersPage() {
  const orders = await getOrders();

  return (
    <div className="px-5 py-8 md:px-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Заказы</h1>
        <p className="mt-1 text-sm text-muted">
          Всего: <span className="nums font-semibold text-ink">{orders.length}</span>
        </p>
      </header>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-paper py-20 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-paper-3 text-muted"><Cart className="h-6 w-6" /></span>
          <p className="mt-4 font-display text-lg font-semibold text-ink">Заказов пока нет</p>
          <p className="mt-1 text-sm text-muted">Оформленные на сайте заказы появятся здесь.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2 text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-semibold">№</th>
                <th className="px-4 py-3 font-semibold">Клиент</th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">Дата</th>
                <th className="px-4 py-3 font-semibold">Статус</th>
                <th className="px-4 py-3 text-right font-semibold">Сумма</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-paper-2">
                  <td className="nums px-4 py-3 font-semibold text-ink">№{o.id}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-ink">{o.customer_name}</div>
                    <div className="nums text-xs text-muted">{o.phone}</div>
                  </td>
                  <td className="hidden px-4 py-3 text-muted md:table-cell">{formatDate(o.created_at)}</td>
                  <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                  <td className="nums px-4 py-3 text-right font-bold text-ink">{formatPrice(o.total)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/orders/${o.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-muted">
                      Открыть <ArrowRight className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
