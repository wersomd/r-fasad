import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { Check, Phone, Truck, ArrowRight } from "@/components/icons";

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; total?: string }>;
}) {
  const sp = await searchParams;
  const id = sp.id ?? "—";
  const total = Number(sp.total) || 0;

  return (
    <div className="mx-auto max-w-2xl px-6 py-20 text-center">
      <span className="mx-auto grid h-20 w-20 place-items-center bg-emerald-600 text-white">
        <Check className="h-10 w-10" />
      </span>
      <h1 className="mt-7 font-display text-4xl font-bold uppercase tracking-tight text-ink">
        Заказ оформлен!
      </h1>
      <p className="mt-3 text-muted">
        Спасибо за заказ. Наш менеджер свяжется с вами в ближайшее время для подтверждения и расчёта доставки.
      </p>

      <div className="mx-auto mt-8 max-w-sm border border-line">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <span className="text-sm text-muted">Номер заказа</span>
          <span className="nums font-display text-xl font-bold text-ink">№ {id}</span>
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-muted">Сумма</span>
          <span className="nums font-display text-xl font-bold text-brand-700">{formatPrice(total)}</span>
        </div>
      </div>

      <div className="mx-auto mt-8 grid max-w-sm gap-3 text-left">
        <div className="flex items-center gap-3 border border-line p-4">
          <Phone className="h-5 w-5 shrink-0 text-brand-600" />
          <span className="text-sm text-ink-soft">Дождитесь звонка менеджера для подтверждения</span>
        </div>
        <div className="flex items-center gap-3 border border-line p-4">
          <Truck className="h-5 w-5 shrink-0 text-brand-600" />
          <span className="text-sm text-ink-soft">Оплата при получении — онлайн-оплата не нужна</span>
        </div>
      </div>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/catalog" className="btn-primary">
          Продолжить покупки <ArrowRight className="h-5 w-5" />
        </Link>
        <Link href="/" className="btn-ghost">На главную</Link>
      </div>
    </div>
  );
}
