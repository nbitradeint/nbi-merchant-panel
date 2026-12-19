import "server-only";
import { NextResponse } from "next/server";
import { getAuthToken, getCurrentUser } from "@/features/auth/session";

export async function requireSession(): Promise<{ token: string } | NextResponse> {
  const [user, token] = await Promise.all([getCurrentUser(), getAuthToken()]);
  if (!user || !token) return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  return { token };
}

export const isResponse = (value: unknown): value is NextResponse => value instanceof NextResponse;