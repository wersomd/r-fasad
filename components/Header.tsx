"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { Logo } from "./Logo";
import { Cart, Search, Menu, Close } from "./icons";

interface NavCategory {
  slug: string;
  name: string;
  icon: string;
}

export function Header({ categories }: { categories: NavCategory[] }) {
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `/catalog?search=${encodeURIComponent(term)}` : "/catalog");
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line/60 bg-paper-2/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-5 md:px-8">
        <button
          className="grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-line-soft lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Меню"
        >
          {open ? <Close className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Logo />

        {/* Center nav (desktop) */}
        <nav className="ml-6 hidden items-center gap-7 text-[14px] text-ink-soft lg:flex">
          <Link href="/catalog" className="transition-colors hover:text-ink">Каталог</Link>
          <Link href="/delivery" className="transition-colors hover:text-ink">Доставка</Link>
          <Link href="/contacts" className="transition-colors hover:text-ink">Контакты</Link>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <form onSubmit={submitSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Поиск"
              className="h-9 w-40 rounded-full border border-transparent bg-line-soft pl-9 pr-3 text-sm text-ink outline-none transition-all placeholder:text-muted focus:w-56 focus:border-line focus:bg-paper"
            />
          </form>

          <Link
            href="/cart"
            className="relative grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-line-soft"
            aria-label="Корзина"
          >
            <Cart className="h-[18px] w-[18px]" />
            {ready && count > 0 && (
              <span className="nums absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-line bg-paper-2 lg:hidden">
          <div className="px-5 py-5">
            <form onSubmit={submitSearch} className="relative mb-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Поиск по каталогу"
                className="h-11 w-full rounded-full border border-line bg-paper pl-10 pr-4 text-sm text-ink outline-none"
              />
            </form>
            <Link
              href="/catalog"
              onClick={() => setOpen(false)}
              className="block py-2.5 text-[17px] font-medium text-ink"
            >
              Каталог
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/catalog?category=${c.slug}`}
                onClick={() => setOpen(false)}
                className="block py-2.5 text-[15px] text-ink-soft"
              >
                {c.name}
              </Link>
            ))}
            <Link
              href="/delivery"
              onClick={() => setOpen(false)}
              className="block py-2.5 text-[15px] text-ink-soft"
            >
              Доставка
            </Link>
            <Link
              href="/contacts"
              onClick={() => setOpen(false)}
              className="block py-2.5 text-[15px] text-ink-soft"
            >
              Контакты
            </Link>
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="mt-2 block py-2.5 text-[15px] font-medium text-muted"
            >
              Вход для персонала
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
