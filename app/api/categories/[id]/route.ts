import { NextResponse } from "next/server";
import { getCategoryById, updateCategory, deleteCategory } from "@/lib/db";
import { isAuthed } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Неавторизован" }, { status: 401 });
  const { id } = await params;
  if (!(await getCategoryById(Number(id)))) return NextResponse.json({ error: "Не найдено" }, { status: 404 });

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = String(b.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Укажите название категории" }, { status: 400 });

  await updateCategory(Number(id), {
    name,
    description: String(b.description ?? "").trim(),
    icon: String(b.icon ?? "tool").trim(),
    sort: Math.round(Number(b.sort) || 0),
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Неавторизован" }, { status: 401 });
  const { id } = await params;
  await deleteCategory(Number(id));
  return NextResponse.json({ ok: true });
}
