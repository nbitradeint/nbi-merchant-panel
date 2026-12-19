import { NextResponse, type NextRequest } from "next/server";
import { ENDPOINTS } from "@/config/endpoints";
import { apiFetch } from "@/lib/api-client";
import { isResponse, requireSession } from "@/lib/route-guard";

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { id } = await ctx.params;
  const contentType = req.headers.get("content-type") ?? "";
  const body = contentType.includes("multipart/form-data")
    ? await req.formData()
    : await req.json().catch(() => null);

  const res = await apiFetch(ENDPOINTS.PRODUCTS.STATUS(encodeURIComponent(id)), {
    method: "PATCH",
    body,
    token: session.token,
    timeoutMs: 30000,
  });

  return res.ok
    ? NextResponse.json(res.body)
    : NextResponse.json(
        { message: res.message ?? "Failed to update product status" },
        { status: res.status || 502 }
      );
}