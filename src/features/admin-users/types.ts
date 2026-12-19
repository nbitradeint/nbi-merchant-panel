import type { Role } from "@/features/auth/types";

export type AdminUser = {
  id: string;
  name: string;
  username: string;
  email: string | null;
  phone: string;
  altPhone: string | null;
  role: Role;
  isActive: boolean;
  isBanned: boolean;
  bannedReason: string | null;
  lastLogin: string | null; // ISO date, null = never signed in
  createdAt: string;
};