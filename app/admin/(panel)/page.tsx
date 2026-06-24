import Link from "next/link";
import { getStats, getOrders } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/format";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { Box, Tag, Cart, ArrowRight } from "@/components/icons";

export default async function AdminDashboard() {
  const stats = await getStats();
  const recent = (await getOrders()).slice(0, 6);

  return (
    <div className="px-5 py-8 md:px-10">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Сводка</h1>
        <p className="mt-1 text-sm text-muted">Обзор магазина R-Fasad</p>
      </header>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Выручка" value={formatPrice(stats.revenue)} accent />
        <StatCard label="Новых заказов" value={String(stats.newOrders)} sub={`всего ${stats.orders}`} />
        <StatCard label="Товаров" value={String(stats.products)} sub={`${stats.categories} категорий`} />
        <StatCard label="Заканчивается" value={String(stats.lowStock)} sub="мало на складе" warn={stats.lowStock > 0} />
      </div>

      {/* Quick actions */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <QuickLink href="/admin/products/new" icon={<Box className="h-5 w-5" />} title="Добавить товар" />
        <QuickLink href="/admin/categories" icon={<Tag className="h-5 w-5" />} title="Категории" />
        <QuickLink href="/admin/orders" icon={<Cart className="h-5 w-5" />} title="Все заказы" />
      </div>

      {/* Recent orders */}
      <section className="mt-10">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">Последние заказы</h2>
          <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-muted">
            Все заказы <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="py-10 text-center text-muted">Заказов пока нет.</p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-paper">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-paper-2 text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 font-semibold">№</th>
                  <th className="px-4 py-3 font-semibold">Клиент</th>
                  <th className="hidden px-4 py-3 font-semibold sm:table-cell">Дата</th>
                  <th className="px-4 py-3 font-semibold">Статус</th>
                  <th className="px-4 py-3 text-right font-semibold">Сумма</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recent.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-paper-2">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="nums font-semibold text-ink hover:underline">
                        №{o.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">{o.customer_name}</div>
                      <div className="nums text-xs text-muted">{o.phone}</div>
                    </td>
                    <td className="hidden px-4 py-3 text-muted sm:table-cell">{formatDate(o.created_at)}</td>
                    <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                    <td className="nums px-4 py-3 text-right font-bold text-ink">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value, sub, accent, warn }: { label: string; value: string; sub?: string; accent?: boolean; warn?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border p-5 ${accent ? "border-ink bg-ink text-white" : "border-line bg-paper"}`}>
      <div className="relative">
        <div className={`text-xs font-semibold uppercase tracking-wide ${accent ? "text-brand-50" : "text-muted"}`}>{label}</div>
        <div className={`nums mt-2 font-display text-3xl font-bold leading-none ${accent ? "text-white" : warn ? "text-brand-700" : "text-ink"}`}>{value}</div>
        {sub && <div className={`mt-1.5 text-xs ${accent ? "text-brand-100" : "text-muted"}`}>{sub}</div>}
      </div>
    </div>
  );
}

function QuickLink({ href, icon, title }: { href: string; icon: React.ReactNode; title: string }) {
  return (
    <Link href={href} className="group flex items-center justify-between rounded-2xl border border-line bg-paper px-5 py-4 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(0,0,0,0.35)]">
      <span className="flex items-center gap-3 font-medium text-ink">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-paper-3 text-ink transition-colors group-hover:bg-ink group-hover:text-white">{icon}</span>
        {title}
      </span>
      <ArrowRight className="h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-ink" />
    </Link>
  );
}
