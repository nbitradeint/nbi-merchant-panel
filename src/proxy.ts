import { NextResponse, type NextRequest } from "next/server";
import { SIGN_IN } from "@/config/routes";
import { SESSION_COOKIE, USER_COOKIE } from "@/features/auth/constants";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const userCookie = req.cookies.get(USER_COOKIE)?.value;

  // Forward session token as Authorization header for rewritten /api/v1/* backend calls
  if (pathname.startsWith("/api/v1/")) {
    const requestHeaders = new Headers(req.headers);
    if (token && !requestHeaders.has("authorization")) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  const onSignIn = pathname === SIGN_IN;
  if (!onSignIn && (!token || !userCookie)) {
    return NextResponse.redirect(new URL(SIGN_IN, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/v1/:path*", "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};