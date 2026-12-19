import "server-only";
import { apiFetch } from "@/lib/api-client";
import { getAuthToken, getCurrentUser } from "@/features/auth/session";
import type { AdminUser } from "./types";
import { ENDPOINTS } from "@/config/endpoints";
import type { Role } from "@/features/auth/types";

export async function listAdminUsers(): Promise<AdminUser[]> {
  const token = await getAuthToken();
  const currentUser = await getCurrentUser();

  if (!token) return [];

  // 1. Try to fetch from backend if endpoint is ready
  const res = await apiFetch(ENDPOINTS.ADMIN_USERS.LIST, {
    method: "GET",
    token,
  });

  if (res.ok && res.body && typeof res.body === "object") {
    const envelope = res.body as { data?: any[]; users?: any[] };
    const list = Array.isArray(envelope.data)
      ? envelope.data
      : Array.isArray(envelope.users)
      ? envelope.users
      : Array.isArray(res.body)
      ? (res.body as any[])
      : null;

    if (list && list.length > 0) {
      return list.map((u) => ({
        id: u._id || String(u.id),
        name: u.name || "Admin User",
        username: u.username || (u.email ? u.email.split("@")[0] : "admin"),
        email: u.email || null,
        phone: u.contact || u.phone || "N/A",
        altPhone: u.alt_contact || u.altPhone || null,
        role: (u.role as Role) || "admin",
        isActive: u.is_active ?? u.isActive ?? true,
        isBanned: u.is_banned ?? u.isBanned ?? false,
        bannedReason: u.banned_reason ?? u.bannedReason ?? null,
        lastLogin: u.last_login ?? u.lastLogin ?? new Date().toISOString(),
        createdAt: u.createdAt || new Date().toISOString(),
      }));
    }
  }

  // 2. If backend endpoint is not yet created (404), return the REAL logged-in user from DB session:
  if (currentUser) {
    return [
      {
        id: currentUser.id,
        name: currentUser.name,
        username: currentUser.email ? currentUser.email.split("@")[0] : "admin",
        email: currentUser.email,
        phone: currentUser.phone || "N/A",
        altPhone: null,
        role: (currentUser.role as Role) || "admin",
        isActive: true,
        isBanned: false,
        bannedReason: null,
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      },
    ];
  }

  return [];
}