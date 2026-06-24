import { NextResponse } from "next/server";
import { getOrderById, updateOrderStatus } from "@/lib/db";
import { isAuthed } from "@/lib/auth";
import type { OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["new", "processing", "done", "cancelled"];

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Неавторизован" }, { status: 401 });
  const { id } = await params;
  const order = await getOrderById(Number(id));
  if (!order) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(order);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Неавторизован" }, { status: 401 });
  const { id } = await params;
  if (!(await getOrderById(Number(id)))) return NextResponse.json({ error: "Не найдено" }, { status: 404 });

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const status = String(b.status ?? "") as OrderStatus;
  if (!STATUSES.includes(status)) return NextResponse.json({ error: "Неверный статус" }, { status: 400 });

  await updateOrderStatus(Number(id), status);
  return NextResponse.json({ ok: true });
}
