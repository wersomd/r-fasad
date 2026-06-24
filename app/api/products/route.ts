import { NextResponse } from "next/server";
import { getProducts, createProduct } from "@/lib/db";
import { isAuthed } from "@/lib/auth";
import { parseProductBody } from "../_helpers";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const sortParam = sp.get("sort");
  const sort = (["new", "price-asc", "price-desc", "name"].includes(sortParam ?? "")
    ? sortParam
    : undefined) as "new" | "price-asc" | "price-desc" | "name" | undefined;

  const products = await getProducts({
    categorySlug: sp.get("category") ?? undefined,
    search: sp.get("search") ?? undefined,
    featured: sp.get("featured") === "1",
    sort,
    limit: sp.get("limit") ? Number(sp.get("limit")) : undefined,
  });
  return NextResponse.json(products);
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Неавторизован" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = parseProductBody(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const id = await createProduct(parsed.value);
  return NextResponse.json({ id }, { status: 201 });
}
