"use client";

import { useRouter, useSearchParams } from "next/navigation";

const OPTIONS = [
  { value: "new", label: "Сначала новые" },
  { value: "price-asc", label: "Сначала дешёвые" },
  { value: "price-desc", label: "Сначала дорогие" },
  { value: "name", label: "По названию" },
];

export function SortSelect({ current }: { current: string }) {
  const router = useRouter();
  const sp = useSearchParams();

  function onChange(value: string) {
    const params = new URLSearchParams(sp.toString());
    if (value === "new") params.delete("sort");
    else params.set("sort", value);
    router.push(`/catalog?${params.toString()}`);
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted sm:inline">Сортировка:</span>
      <select
        value={current}
        onChange={(e) => onChange(e.target.value)}
        className="field h-10 w-auto cursor-pointer py-0 pr-8 font-semibold"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
