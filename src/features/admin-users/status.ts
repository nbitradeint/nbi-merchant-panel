import type { AdminUser } from "./types";

export type AdminUserStatus = "active" | "inactive" | "banned";

// Banned beats inactive, which beats active
export const getStatus = (u: Pick<AdminUser, "isActive" | "isBanned">): AdminUserStatus =>
  u.isBanned ? "banned" : !u.isActive ? "inactive" : "active";