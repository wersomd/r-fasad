"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash } from "./icons";

export function DeleteButton({
  url,
  confirmText,
  redirectTo,
  className = "",
  label,
}: {
  url: string;
  confirmText: string;
  redirectTo?: string;
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onDelete() {
    if (!confirm(confirmText)) return;
    setLoading(true);
    const res = await fetch(url, { method: "DELETE" });
    if (res.ok) {
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } else {
      setLoading(false);
      alert("Не удалось удалить");
    }
  }

  return (
    <button
      onClick={onDelete}
      disabled={loading}
      className={className || "grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-red-400 hover:bg-red-50 hover:text-red-600"}
      aria-label="Удалить"
      title="Удалить"
    >
      <Trash className="h-4 w-4" />
      {label && <span className="ml-2">{label}</span>}
    </button>
  );
}
