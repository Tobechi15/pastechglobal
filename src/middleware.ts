import { NextResponse, type NextRequest } from "next/server";

/**
 * Lightweight edge gate for the admin area. It only checks that an Auth.js
 * session cookie exists — every admin page, server action and route handler
 * performs the real database-backed permission check on the server.
 */
export function middleware(request: NextRequest) {
  const hasSession =
    request.cookies.has("authjs.session-token") ||
    request.cookies.has("__Secure-authjs.session-token");

  if (!hasSession) {
    const login = new URL("/login", request.nextUrl.origin);
    login.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
