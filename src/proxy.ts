import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function proxy(request: NextRequest) {
  try {
    const sessionCookie = getSessionCookie(request, {
      cookiePrefix: "limo",
    });

    const { pathname } = request.nextUrl;
    const isLoginPage = pathname === "/login";

    // Define routes that REQUIRE a session
    const protectedRoutes = ["/self-profile"];
    const isProtectedRoute = protectedRoutes.some((route) =>
      pathname.startsWith(route),
    );

    // 1. Redirect authenticated users away from login page
    if (sessionCookie && isLoginPage) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // 2. Redirect unauthenticated users away from protected routes
    if (!sessionCookie && isProtectedRoute) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.error("CRITICAL AUTH FAILURE:", error);

    // 2. Avoid infinite loops: If they are already on the error page, just let them through
    if (request.nextUrl.pathname === "/auth-error") {
      return NextResponse.next();
    }

    // 3. Redirect to a professional Error Display page
    // We add a 'reason' param so the error page can be specific
    return NextResponse.redirect(new URL("/auth-error", request.url));
  }
}

export const config = {
  // Apply to everything except API routes, static files, images, etc.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
