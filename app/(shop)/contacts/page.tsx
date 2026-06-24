import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Контакты — R-Fasad",
  description: "Свяжитесь с R-Fasad. Доставка по Шымкенту.",
};

export default function ContactsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <h1 className="font-display text-3xl font-bold uppercase leading-none tracking-tight text-ink md:text-4xl">
        Контакты
      </h1>

      <div className="mt-10">
        <p className="text-[13px] font-medium uppercase tracking-wide text-muted">Телефон</p>
        <a
          href="tel:+77077983316"
          className="mt-2 block font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl"
        >
          8 707 798 3316
        </a>
        <p className="mt-4 text-sm text-muted">Шымкент</p>
      </div>
    </div>
  );
}
