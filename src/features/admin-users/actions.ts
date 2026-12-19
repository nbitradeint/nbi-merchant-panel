"use server";

import { randomInt } from "node:crypto";
import type { Role } from "@/features/auth/types";
import type { ActionResult } from "@/lib/action-result";
import { normalizePhone } from "@/lib/format";
import { createAdminUserSchema, updatePasswordSchema, type CreateAdminUserInput } from "./schema";
import type { AdminUser } from "./types";

// TODO(backend): replace each body with one API call. The API must authenticate the
// caller and check the role on every request. Never trust this front end for permissions.

export async function createAdminUserAction(input: CreateAdminUserInput): Promise<ActionResult<AdminUser>> {
  const parsed = createAdminUserSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the form fields." };
  const v = parsed.data;

  // v.password goes to the backend, which hashes it. The mock never keeps it.
  const user: AdminUser = {
    id: crypto.randomUUID(),
    name: v.name,
    username: `emp-${randomInt(100000, 1000000)}`, // the backend generates this
    email: v.email.toLowerCase(),
    phone: normalizePhone(v.phone),
    altPhone: v.altPhone ? normalizePhone(v.altPhone) : null,
    role: v.role as Role,
    isActive: true, // everything else is a default
    isBanned: false,
    bannedReason: null,
    lastLogin: null,
    createdAt: new Date().toISOString(),
  };
  return { ok: true, data: user };
}

export async function updateAdminUserPasswordAction(id: string, password: string): Promise<ActionResult> {
  if (!id) return { ok: false, error: "Unknown user." };
  if (!updatePasswordSchema.safeParse({ password }).success) {
    return { ok: false, error: "Password does not meet all the requirements." };
  }
  return { ok: true, data: undefined };
}

export async function setAdminUserActiveAction(id: string, isActive: boolean): Promise<ActionResult> {
  if (!id) return { ok: false, error: "Unknown user." };
  void isActive;
  return { ok: true, data: undefined };
}

export async function banAdminUserAction(id: string, reason: string): Promise<ActionResult> {
  if (!id) return { ok: false, error: "Unknown user." };
  if (reason.trim().length < 3) return { ok: false, error: "A ban reason is required." };
  return { ok: true, data: undefined };
}

export async function unbanAdminUserAction(id: string): Promise<ActionResult> {
  if (!id) return { ok: false, error: "Unknown user." };
  return { ok: true, data: undefined };
}