import { NextResponse } from "next/server";
import { getOrders, createOrder } from "@/lib/db";
import { isAuthed } from "@/lib/auth";
import { rateLimit, clientIp, tooMany } from "@/lib/rate-limit";

// Admin: list all orders
export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: "Неавторизован" }, { status: 401 });
  return NextResponse.json(await getOrders());
}

// Public: place an order (checkout, no payment)
export async function POST(req: Request) {
  // Anti-spam: 12 orders per IP per 10 minutes.
  const rl = await rateLimit(`order:${clientIp(req)}`, { limit: 12, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) {
    const t = tooMany(rl.reset);
    return NextResponse.json(
      { error: "Слишком много заказов подряд. Попробуйте позже." },
      { status: t.status, headers: { "Retry-After": String(t.retryAfter) } },
    );
  }

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  const customer_name = String(b.customer_name ?? "").trim();
  const phone = String(b.phone ?? "").trim();
  if (!customer_name) return NextResponse.json({ error: "Укажите имя" }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "Укажите телефон" }, { status: 400 });

  const rawItems = Array.isArray(b.items) ? b.items : [];
  const items = rawItems
    .map((it) => ({
      product_id: Number((it as Record<string, unknown>)?.product_id),
      qty: Math.round(Number((it as Record<string, unknown>)?.qty) || 0),
    }))
    .filter((it) => Number.isFinite(it.product_id) && it.qty > 0);

  if (!items.length) return NextResponse.json({ error: "Корзина пуста" }, { status: 400 });

  const { id, total } = await createOrder({
    customer_name,
    phone,
    address: String(b.address ?? "").trim(),
    comment: String(b.comment ?? "").trim(),
    items,
  });
  return NextResponse.json({ id, total }, { status: 201 });
}
