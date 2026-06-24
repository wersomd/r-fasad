"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { Dashboard, Box, Tag, Cart, Logout, Menu, Close, ArrowRight } from "./icons";

const LINKS = [
  { href: "/admin", label: "Сводка", icon: Dashboard, exact: true },
  { href: "/admin/products", label: "Товары", icon: Box },
  { href: "/admin/categories", label: "Категории", icon: Tag },
  { href: "/admin/orders", label: "Заказы", icon: Cart },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  const nav = (
    <nav className="flex flex-col gap-1">
      {LINKS.map((l) => {
        const active = isActive(l.href, l.exact);
        const Icon = l.icon;
        return (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
              active ? "bg-white text-ink" : "text-stone-300 hover:bg-stone-800 hover:text-white"
            }`}
          >
            <Icon className="h-5 w-5" />
            {l.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile topbar */}
      <div className="flex items-center justify-between border-b border-stone-800 bg-ink px-4 py-3 lg:hidden">
        <Logo onDark />
        <button onClick={() => setOpen((v) => !v)} className="grid h-10 w-10 place-items-center text-white" aria-label="Меню">
          {open ? <Close className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-ink lg:flex">
        <div className="border-b border-stone-800 px-6 py-5">
          <Logo onDark />
        </div>
        <div className="flex-1 px-3 py-5">{nav}</div>
        <SidebarFooter onLogout={logout} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="border-b border-stone-800 bg-ink px-3 py-4 lg:hidden">
          {nav}
          <SidebarFooter onLogout={logout} />
        </div>
      )}
    </>
  );
}

function SidebarFooter({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="border-t border-stone-800 p-3">
      <Link
        href="/"
        className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-stone-400 transition-colors hover:bg-stone-800 hover:text-white"
      >
        <ArrowRight className="h-4 w-4" /> На витрину
      </Link>
      <button
        onClick={onLogout}
        className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-stone-400 transition-colors hover:bg-stone-800 hover:text-white"
      >
        <Logout className="h-4 w-4" /> Выйти
      </button>
    </div>
  );
}
