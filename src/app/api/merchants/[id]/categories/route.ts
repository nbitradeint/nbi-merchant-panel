import { NextResponse, type NextRequest } from "next/server";
import { ENDPOINTS } from "@/config/endpoints";
import { apiFetch } from "@/lib/api-client";
import { isResponse, requireSession } from "@/lib/route-guard";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  // console.log("Bearer Token:", `Bearer ${session.token}`);

  if (isResponse(session)) return session;

  const { id } = await ctx.params;
  const res = await apiFetch(ENDPOINTS.MERCHANT_CATALOG.CATEGORIES(id), {
    method: "GET",
    body: { merchant_id: id }, // <--- ADDED: Fixes 500 when Express reads req.body.merchant_id
    token: session.token,
  });
  return res.ok
    ? NextResponse.json(res.body)
    : NextResponse.json({ message: res.message ?? "Failed to fetch merchant categories" }, { status: res.status || 502 });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as {
    product_category?: string;
    category_ids?: string[];
  } | null;

  // <--- UPDATED: Accepts single product_category or category_ids array
  const categoryIds = body?.product_category
    ? [body.product_category]
    : Array.isArray(body?.category_ids)
    ? body.category_ids
    : [];

  if (categoryIds.length === 0) {
    return NextResponse.json({ message: "Select at least one category." }, { status: 400 });
  }

  // <--- UPDATED: Sends exact backend payload { merchant_id, product_category }
  for (const product_category of categoryIds) {
    const res = await apiFetch(ENDPOINTS.MERCHANT_CATALOG.ASSIGN_CATEGORIES, {
      method: "POST",
      body: {
        merchant_id: id,
        product_category,
      },
      token: session.token,
    });
    if (!res.ok) {
      return NextResponse.json(
        { message: res.message ?? "Failed to assign category" },
        { status: res.status || 502 }
      );
    }
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
export async function PATCH(req: NextRequest) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    is_active?: boolean;
  } | null;

  if (!body?.id || typeof body.is_active !== "boolean") {
    return NextResponse.json(
      { message: "Missing record id or is_active boolean." },
      { status: 400 }
    );
  }

  const res = await apiFetch(ENDPOINTS.MERCHANT_CATALOG.CATEGORY_STATUS(body.id), {
    method: "PATCH",
    body: { is_active: body.is_active },
    token: session.token,
  });

  return res.ok
    ? NextResponse.json(res.body)
    : NextResponse.json(
        { message: res.message ?? "Failed to update category status" },
        { status: res.status || 502 }
      );
}