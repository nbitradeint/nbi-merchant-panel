import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server"; // 
import { SESSION_COOKIE, SESSION_MAX_AGE, USER_COOKIE } from "./constants";
import { getTokenExpiry } from "./jwt";
import { sessionUserSchema } from "./schema";
import type { SessionUser } from "./types";

const encode = (user: SessionUser) => Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
const decode = (raw: string): unknown => JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));

export async function createSession(token: string, user: SessionUser) {
  const store = await cookies();

  // The cookie never outlives the token, and never lasts more than 8 hours
  const exp = getTokenExpiry(token);
  const remaining = exp ? exp - Math.floor(Date.now() / 1000) : SESSION_MAX_AGE;
  const maxAge = Math.min(remaining, SESSION_MAX_AGE);
  if (maxAge <= 0) throw new Error("Token already expired");

  const options = {
    httpOnly: true, // page JavaScript cannot read these
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
  store.set(SESSION_COOKIE, token, options);
  store.set(USER_COOKIE, encode(user), options);
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(USER_COOKIE);
}

/** The backend token, for API calls made on the server */
export async function getAuthToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}



export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const raw = store.get(USER_COOKIE)?.value;



  if (!token || !raw) return null;

  const exp = getTokenExpiry(token);
  if (exp && exp * 1000 <= Date.now()) return null;

  try {
    const decoded = decode(raw);
    const parsed = sessionUserSchema.safeParse(decoded);

    console.log("Parsed session user:", parsed);
    return parsed.success
      ? {
          ...parsed.data,
          email: parsed.data.email ?? "",
          merchant_id: (decoded as SessionUser).merchant_id,
        }
      : null;
  } catch {
    return null;
  }
}