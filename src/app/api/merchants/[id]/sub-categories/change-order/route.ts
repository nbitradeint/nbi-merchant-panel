import { NextResponse, type NextRequest } from "next/server";
import { ENDPOINTS } from "@/config/endpoints";
import { apiFetch } from "@/lib/api-client";
import { isResponse, requireSession } from "@/lib/route-guard";

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;

  const res = await apiFetch(ENDPOINTS.MERCHANT_CATALOG.CHANGE_SUB_CATEGORY_ORDER, {
    method: "PATCH",
    body: {
      merchant_id: id,
      ...body,
    },
    token: session.token,
  });

  return res.ok
    ? NextResponse.json(res.body)
    : NextResponse.json(
        { message: res.message ?? "Failed to change sub-category order" },
        { status: res.status || 502 }
      );
}