"use server";

import { redirect } from "next/navigation";
import { HOME_AFTER_LOGIN, SIGN_IN } from "@/config/routes";
import { loginWithBackend } from "./backend";
import { signInSchema } from "./schema";
import { createSession, destroySession } from "./session";

export type SignInState = { error?: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter a valid email and your password." };

  const result = await loginWithBackend(parsed.data.email, parsed.data.password);
  if (!result.ok) return { error: result.error };

  await createSession(result.token, result.user);
  redirect(HOME_AFTER_LOGIN);
}

export async function signOut() {
  await destroySession();
  redirect(SIGN_IN);
}