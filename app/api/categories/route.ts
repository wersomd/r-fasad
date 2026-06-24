import { NextResponse } from "next/server";
import { getCategoriesWithCounts, createCategory } from "@/lib/db";
import { isAuthed } from "@/lib/auth";

export async function GET() {
  return NextResponse.json(await getCategoriesWithCounts());
}

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Неавторизован" }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = String(b.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Укажите название категории" }, { status: 400 });

  const id = await createCategory({
    name,
    description: String(b.description ?? "").trim(),
    icon: String(b.icon ?? "tool").trim(),
    sort: Math.round(Number(b.sort) || 0),
  });
  return NextResponse.json({ id }, { status: 201 });
}
