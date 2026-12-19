import { NextResponse, type NextRequest } from "next/server";
import { ENDPOINTS } from "@/config/endpoints";
import { apiFetch } from "@/lib/api-client";
import { isResponse, requireSession } from "@/lib/route-guard";

export async function GET(req: NextRequest) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const qs = req.nextUrl.searchParams.toString();
  const path = `${ENDPOINTS.PRODUCTS.LIST}${qs ? `?${qs}` : ""}`;

  const res = await apiFetch(path, { method: "GET", token: session.token });
  return res.ok
    ? NextResponse.json(res.body)
    : NextResponse.json(
        { message: res.message ?? "Failed to fetch products" },
        { status: res.status || 502 }
      );
}

export async function POST(req: NextRequest) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const contentType = req.headers.get("content-type") ?? "";
  const body = contentType.includes("multipart/form-data")
    ? await req.formData()
    : await req.json().catch(() => null);

  const res = await apiFetch(ENDPOINTS.PRODUCTS.CREATE, {
    method: "POST",
    body,
    token: session.token,
    timeoutMs: 30000,
  });
  return res.ok
    ? NextResponse.json(res.body, { status: res.status })
    : NextResponse.json(
        { message: res.message ?? "Failed to create product" },
        { status: res.status || 502 }
      );
}