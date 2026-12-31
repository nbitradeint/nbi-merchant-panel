import { NextResponse, type NextRequest } from "next/server";
import { ENDPOINTS } from "@/config/endpoints";
import { apiFetch } from "@/lib/api-client";
import { isResponse, requireSession } from "@/lib/route-guard";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { id } = await ctx.params;
  const categoryId = req.nextUrl.searchParams.get("product_category") ?? undefined; // <--- ADDED: Optional category filter

  const res = await apiFetch(ENDPOINTS.MERCHANT_CATALOG.SUB_CATEGORIES(id, categoryId), {
    method: "GET",
    body: {
      merchant_id: id, // <--- ADDED: Fixes 500 when Express reads req.body.merchant_id
      ...(categoryId ? { product_category: categoryId } : {}), // <--- ADDED: Optional filter in body too
    },
    token: session.token,
  });
  return res.ok
    ? NextResponse.json(res.body)
    : NextResponse.json({ message: res.message ?? "Failed to fetch merchant sub-categories" }, { status: res.status || 502 });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as {
    product_category?: string;
    category_id?: string;
    product_subcategory?: string;
    sub_category_ids?: string[];
  } | null;

  // <--- UPDATED: Accepts product_category/category_id and single or multiple sub-categories
  const product_category = body?.product_category ?? body?.category_id ?? "";
  const subCategoryIds = body?.product_subcategory
    ? [body.product_subcategory]
    : Array.isArray(body?.sub_category_ids)
    ? body.sub_category_ids
    : [];

  if (!product_category || subCategoryIds.length === 0) {
    return NextResponse.json({ message: "Select a category and at least one sub-category." }, { status: 400 });
  }

  // <--- UPDATED: Sends exact backend payload { merchant_id, product_category, product_subcategory }
  for (const product_subcategory of subCategoryIds) {
    const res = await apiFetch(ENDPOINTS.MERCHANT_CATALOG.ASSIGN_SUB_CATEGORIES, {
      method: "POST",
      body: {
        merchant_id: id,
        product_category,
        product_subcategory,
      },
      token: session.token,
    });
    if (!res.ok) {
      return NextResponse.json(
        { message: res.message ?? "Failed to assign sub-category" },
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

  const res = await apiFetch(ENDPOINTS.MERCHANT_CATALOG.SUB_CATEGORY_STATUS(body.id), {
    method: "PATCH",
    body: { is_active: body.is_active },
    token: session.token,
  });

  return res.ok
    ? NextResponse.json(res.body)
    : NextResponse.json(
        { message: res.message ?? "Failed to update sub-category status" },
        { status: res.status || 502 }
      );
}