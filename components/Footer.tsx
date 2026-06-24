import Link from "next/link";
import { Logo } from "./Logo";
import type { Category } from "@/lib/types";

export function Footer({ categories }: { categories: Category[] }) {
  return (
    <footer className="mt-32 border-t border-line bg-paper-2 text-ink-soft">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Фасадные материалы для зданий. Вентфасады, керамогранит,
            композит, клинкер — продажа и замер по Шымкенту. Доставка по необходимости.
          </p>
          <a
            href="tel:+77077983316"
            className="mt-6 inline-block font-display text-2xl font-semibold tracking-tight text-ink"
          >
            8 707 798 3316
          </a>
          <div className="mt-2 text-sm text-muted">WhatsApp · звонок · Пн–Сб 9:00–19:00</div>
        </div>

        <div className="md:col-span-3">
          <h4 className="text-[13px] font-semibold text-ink">Категории</h4>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/catalog?category=${c.slug}`} className="transition-colors hover:text-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h4 className="text-[13px] font-semibold text-ink">Покупателям</h4>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li><Link href="/catalog" className="transition-colors hover:text-ink">Каталог</Link></li>
            <li><Link href="/cart" className="transition-colors hover:text-ink">Корзина</Link></li>
            <li><Link href="/delivery" className="transition-colors hover:text-ink">Доставка</Link></li>
            <li><Link href="/contacts" className="transition-colors hover:text-ink">Контакты</Link></li>
            <li><Link href="/admin" className="transition-colors hover:text-ink">Вход для персонала</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted md:flex-row md:px-8">
          <p>© {new Date().getFullYear()} R-Fasad. Демонстрационный магазин.</p>
          <p>Цены в тенге (₸). Оплата при получении.</p>
        </div>
      </div>
    </footer>
  );
}
