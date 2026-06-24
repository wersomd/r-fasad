import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/format";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { StatusControl } from "@/components/StatusControl";
import { Phone, Truck } from "@/components/icons";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(Number(id));
  if (!order) notFound();

  return (
    <div className="px-5 py-8 md:px-10">
      <nav className="mb-4 flex items-center gap-2 text-xs text-muted">
        <Link href="/admin/orders" className="hover:text-brand-700">Заказы</Link>
        <span>/</span>
        <span className="text-ink">№{order.id}</span>
      </nav>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Заказ №{order.id}</h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <span className="text-sm text-muted">{formatDate(order.created_at)}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Items */}
        <div>
          <div className="overflow-hidden rounded-2xl border border-line bg-paper">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-line bg-paper-2 text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 font-semibold">Товар</th>
                  <th className="px-4 py-3 text-right font-semibold">Цена</th>
                  <th className="px-4 py-3 text-right font-semibold">Кол-во</th>
                  <th className="px-4 py-3 text-right font-semibold">Сумма</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.items.map((it) => (
                  <tr key={it.id}>
                    <td className="px-4 py-3 font-medium text-ink">{it.name}</td>
                    <td className="nums px-4 py-3 text-right text-ink-soft">{formatPrice(it.price)}</td>
                    <td className="nums px-4 py-3 text-right text-ink-soft">{it.qty} {it.unit}</td>
                    <td className="nums px-4 py-3 text-right font-bold text-ink">{formatPrice(it.price * it.qty)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink bg-paper-2">
                  <td colSpan={3} className="px-4 py-3 text-right font-display text-sm font-semibold tracking-tight text-ink">Итого</td>
                  <td className="nums px-4 py-3 text-right font-display text-lg font-semibold text-ink">{formatPrice(order.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="mt-6 rounded-2xl border border-line bg-paper p-6">
            <h2 className="font-display text-base font-semibold tracking-tight text-ink">Управление статусом</h2>
            <p className="mb-4 mt-1 text-xs text-muted">Текущий статус заказа можно изменить в любой момент.</p>
            <StatusControl orderId={order.id} current={order.status} />
          </div>
        </div>

        {/* Customer */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-paper p-6">
            <h2 className="font-display text-base font-semibold tracking-tight text-ink">Клиент</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">Имя</dt>
                <dd className="font-semibold text-ink">{order.customer_name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">Телефон</dt>
                <dd className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-brand-600" />
                  <a href={`tel:${order.phone}`} className="nums font-semibold text-ink hover:text-brand-700">{order.phone}</a>
                </dd>
              </div>
              {order.address && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted">Адрес доставки</dt>
                  <dd className="flex items-start gap-2 text-ink-soft">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    {order.address}
                  </dd>
                </div>
              )}
              {order.comment && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted">Комментарий</dt>
                  <dd className="text-ink-soft">{order.comment}</dd>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
