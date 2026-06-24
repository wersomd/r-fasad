import Link from "next/link";
import { getCategoriesWithCounts, getProducts } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import { CategoryIcon, ArrowRight } from "@/components/icons";

export default async function HomePage() {
  const categories = await getCategoriesWithCounts();
  const featured = await getProducts({ featured: true, limit: 8 });
  const iconBySlug = new Map(categories.map((c) => [c.slug, c.icon]));

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="mx-auto max-w-7xl px-5 pt-20 pb-10 text-center md:px-8 md:pt-28">
        <span className="chip bg-line-soft text-ink-soft">
          <span className="h-1.5 w-1.5 rounded-full bg-ink" /> Фасадные материалы со склада в Шымкенте
        </span>
        <h1 className="t-hero font-display mx-auto mt-6 max-w-4xl font-semibold text-ink rise">
          Фасад, который<br />
          <span className="text-muted">говорит за здание.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft md:text-xl">
          Вентилируемые системы, керамогранит, композит, клинкер и HPL. Продаём
          со склада, бесплатно считаем по вашим м² и выезжаем на замер. Доставка — по необходимости.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/catalog" className="btn-primary px-7 py-3.5 text-base">
            Открыть каталог <ArrowRight className="h-[18px] w-[18px]" />
          </Link>
          <a href="https://wa.me/77077983316" target="_blank" rel="noopener" className="btn-ghost px-7 py-3.5 text-base">
            Рассчитать фасад
          </a>
        </div>

        {/* Signature: the material slab as hero product */}
        <div className="relative mx-auto mt-16 max-w-5xl">
          <div className="slab relative aspect-[16/8] w-full overflow-hidden rounded-[28px] rise">
            <div className="slab-seams absolute inset-0" />
            <div className="absolute inset-x-6 bottom-6 flex flex-wrap items-end justify-between gap-4 text-left">
              <div>
                <div className="text-[13px] font-medium text-white/55">Керамогранит · вентфасад</div>
                <div className="font-display mt-1 text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  600 × 1200, 10,5 мм
                </div>
              </div>
              <div className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur">
                от 5 400 ₸ / м²
              </div>
            </div>
          </div>
          {/* soft floor reflection */}
          <div className="mx-auto h-10 w-3/4 rounded-[50%] bg-ink/10 blur-2xl" />
        </div>
      </section>

      {/* ---------------- Quiet proof strip ---------------- */}
      <section className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <div className="grid grid-cols-2 gap-y-8 border-y border-line py-8 md:grid-cols-4">
          <Fact value="1 день" label="расчёт фасада" />
          <Fact value="30+" label="позиций со склада" />
          <Fact value="м²" label="цена под проект" />
          <Fact value="Замер" label="выезд на объект" />
        </div>
      </section>

      {/* ---------------- Categories ---------------- */}
      <section id="categories" className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <SectionHead title="Категории" sub="Выберите систему или материал" href="/catalog" linkText="Весь каталог" />
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/catalog?category=${c.slug}`}
              className="card group flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-[0_24px_60px_-32px_rgba(0,0,0,0.35)]"
            >
              <div className="slab relative aspect-[4/3] overflow-hidden">
                <div className="slab-seams absolute inset-0" />
                <CategoryIcon
                  name={c.icon}
                  strokeWidth={1.1}
                  className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 text-white/45 transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="flex flex-1 items-center justify-between gap-2 p-5">
                <h3 className="font-display text-[17px] font-semibold leading-tight tracking-tight text-ink">
                  {c.name}
                </h3>
                <span className="nums shrink-0 text-sm text-muted">{c.count}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- Featured ---------------- */}
      <section className="mx-auto max-w-7xl px-5 pb-8 md:px-8">
        <SectionHead title="Популярные решения" sub="Что чаще всего берут на объект" href="/catalog" linkText="Смотреть все" />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} p={p} icon={iconBySlug.get(p.category_slug ?? "")} />
          ))}
        </div>
      </section>

      {/* ---------------- Statement band ---------------- */}
      <section className="px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-black px-6 py-20 text-center text-white md:px-12 md:py-28">
          <h2 className="t-section font-display mx-auto max-w-3xl font-semibold">
            Считаем фасад по вашим м². Бесплатно.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/60">
            Пришлите площадь или проект — подберём систему, посчитаем материал
            и подсистему. Доставку организуем по необходимости.
          </p>
          <a href="https://wa.me/77077983316" target="_blank" rel="noopener" className="mt-9 inline-flex rounded-full bg-white px-7 py-3.5 text-base font-medium text-ink transition-transform hover:scale-[1.02] active:scale-95">
            Заказать расчёт в WhatsApp
          </a>
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/10 pt-10">
            <DarkStat value="1 день" label="на расчёт" />
            <DarkStat value="Гарантия" label="сертификаты" />
            <DarkStat value="Замер" label="на объекте" />
          </div>
        </div>
      </section>
    </>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center md:text-left">
      <div className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">{value}</div>
      <div className="mt-1.5 text-sm text-muted">{label}</div>
    </div>
  );
}

function DarkStat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-xl font-semibold tracking-tight text-white md:text-2xl">{value}</div>
      <div className="mt-1 text-sm text-white/50">{label}</div>
    </div>
  );
}

function SectionHead({ title, sub, href, linkText }: { title: string; sub: string; href: string; linkText: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="t-section font-display font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-base text-muted md:text-lg">{sub}</p>
      </div>
      <Link href={href} className="hidden shrink-0 items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-muted sm:inline-flex">
        {linkText} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
