"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Ошибка входа");
        setLoading(false);
        return;
      }
      router.push(sp.get("from") ?? "/admin");
      router.refresh();
    } catch {
      setError("Ошибка сети");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm">
      <div className="rounded-3xl border border-stone-800 bg-stone-900/70 p-8 backdrop-blur">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
          Вход в панель
        </h1>
        <p className="mt-1 text-sm text-stone-400">Управление магазином R-Fasad</p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="label text-stone-400">Логин</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="field border-stone-700 bg-stone-950 text-white placeholder:text-stone-600 focus:border-stone-500 focus:ring-white/10"
              placeholder="admin"
              autoFocus
            />
          </div>
          <div>
            <label className="label text-stone-400">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field border-stone-700 bg-stone-950 text-white placeholder:text-stone-600 focus:border-stone-500 focus:ring-white/10"
              placeholder="••••••••"
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn mt-6 w-full bg-white px-6 py-3 text-ink hover:bg-stone-200 active:scale-[0.98]">
          {loading ? "Входим…" : "Войти"}
        </button>

        {process.env.NODE_ENV !== "production" && (
          <p className="mt-5 border-t border-stone-800 pt-4 text-center text-xs text-stone-500">
            Демо-доступ: <span className="font-semibold text-stone-300">admin</span> / <span className="font-semibold text-stone-300">admin123</span>
          </p>
        )}
      </div>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4">
      <div className="absolute inset-0 blueprint-orange opacity-50" />
      <div className="relative flex flex-col items-center">
        <div className="mb-8">
          <Logo onDark />
        </div>
        <div className="relative">
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
