import { NextResponse } from "next/server";
import { listAdminUsers } from "@/features/admin-users/api";
import { isResponse, requireSession } from "@/lib/route-guard";

export async function GET() {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const users = await listAdminUsers();
  return NextResponse.json({ data: users });
}