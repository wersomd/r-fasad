import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Доставка — R-Fasad",
  description: "Информация о доставке R-Fasad по Шымкенту.",
};

export default function DeliveryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <h1 className="font-display text-3xl font-bold uppercase leading-none tracking-tight text-ink md:text-4xl">
        Доставка
      </h1>
      <p className="mt-6 max-w-md text-sm text-muted">
        Информация о доставке скоро появится.
      </p>
    </div>
  );
}
