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
  // Postgres timestamptz arrives as ISO ("...T...Z"); the old SQLite format was
  // "YYYY-MM-DD HH:MM:SS" (UTC). Normalise both to a parseable date.
  const norm = iso.includes("T") ? iso : iso.replace(" ", "T") + "Z";
  const d = new Date(norm);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
