"use server";

import { redirect } from "next/navigation";
import { HOME_AFTER_LOGIN, SIGN_IN } from "@/config/routes";
import { loginWithBackend } from "./backend";
import { signInSchema } from "./schema";
import { createSession, destroySession } from "./session";

export type SignInState = { error?: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = signInSchema.safeParse({
    mobile: formData.get("mobile"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter a valid contact number and your password." };

  const result = await loginWithBackend(parsed.data.mobile, parsed.data.password);

  if (!result.ok) return { error: result.error };



  console.log("Creating session for user:", result);
  await createSession(result.token, result.user);

  redirect(HOME_AFTER_LOGIN);
  return {};
}

export async function signOut() {
  await destroySession();
  redirect(SIGN_IN);
}