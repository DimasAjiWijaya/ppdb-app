import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // We rely on client-side auth context for route protection.
  // Middleware here handles basic path redirects.
  // The actual role-based protection happens in layout.tsx via useAuth hook.

  // Redirect root → /login
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/student/:path*", "/admin/:path*"],
};
