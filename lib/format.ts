const nf = new Intl.NumberFormat("ru-RU");

/** 1500 -> "1 500 ₸" */
export function formatPrice(value: number): string {
  return `${nf.format(value)} ₸`;
}

/** 1500 -> "1 500" (no currency) */
export function formatNumber(value: number): string {
  return nf.format(value);
}

export function formatDate(iso: string): string {
  // stored as "YYYY-MM-DD HH:MM:SS" (UTC, via SQLite datetime('now'))
  const d = new Date(iso.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
