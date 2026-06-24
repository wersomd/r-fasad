import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ArrowRight } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-6 text-center">
      <div className="absolute inset-0 blueprint-orange opacity-50" />
      <div className="absolute left-0 top-0 h-3 w-full hazard opacity-90" />
      <div className="relative">
        <Logo onDark />
        <h1 className="mt-10 font-display text-7xl font-bold uppercase leading-none text-white">404</h1>
        <p className="mt-4 font-display text-xl uppercase tracking-wide text-brand-500">Страница не найдена</p>
        <p className="mt-2 max-w-md text-stone-400">
          Возможно, товар снят с продажи или ссылка устарела. Вернитесь в каталог.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/catalog" className="btn-primary">
            В каталог <ArrowRight className="h-5 w-5" />
          </Link>
          <Link href="/" className="btn h-12 border border-stone-600 px-6 text-white hover:border-white">
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
}
