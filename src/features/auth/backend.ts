import "server-only";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import { ADMIN_PANEL_ROLES } from "./constants";
import type { SessionUser } from "./types";
import { ENDPOINTS } from "@/config/endpoints";

const loginResponseSchema = z.object({
  data: z.object({
    token: z.string().min(20),
    user: z.object({
      _id: z.string().min(1),
      name: z.string(),
      email: z.string(),
      contact: z.string().nullish(),
      role: z.string(),
      is_active: z.boolean().optional(),
      is_banned: z.boolean().optional(),
    }),
  }),
});

type LoginResult = { ok: true; token: string; user: SessionUser } | { ok: false; error: string };

function errorFor(status: number, backendMessage: string | null): string {
  if (status === 0) return "Cannot reach the server. Check your connection and try again.";
  if (status === 200 || status === 400 || status === 401 || status === 404) return "Wrong email or password.";
  if (status === 403) return backendMessage ?? "This account is not allowed to sign in.";
  if (status === 429) return "Too many attempts. Wait a few minutes and try again.";
  if (status >= 500) return "The server had a problem. Please try again shortly.";
  return "Sign in failed. Please try again.";
}

export async function loginWithBackend(email: string, password: string): Promise<LoginResult> {
  const res = await apiFetch(ENDPOINTS.AUTH.LOGIN, { 
    method: "POST", 
    body: { email, password } 
  });
  if (!res.ok) return { ok: false, error: errorFor(res.status, res.message) };

  const parsed = loginResponseSchema.safeParse(res.body);
  if (!parsed.success) return { ok: false, error: "The server sent an unexpected response." };

  const { token, user } = parsed.data.data;

  if (user.is_banned) return { ok: false, error: "This account is banned. Contact a super admin." };
  if (user.is_active === false) return { ok: false, error: "This account is inactive. Contact a super admin." };
  if (!(ADMIN_PANEL_ROLES as readonly string[]).includes(user.role.toLowerCase())) {
    return { ok: false, error: "This account does not have access to the admin panel." };
  }

  return {
    ok: true,
    token,
    user: { id: user._id, name: user.name, role: user.role, email: user.email, phone: user.contact ?? null },
  };
}