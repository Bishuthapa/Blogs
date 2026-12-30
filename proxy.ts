
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

// An expired cookie counts as logged out, so /login stays reachable.
function isLoggedIn(request: NextRequest): boolean {
    const token = request.cookies.get("token")?.value;
    if (!token || !process.env.TOKEN_SECRET) return false;
    try {
        jwt.verify(token, process.env.TOKEN_SECRET);
        return true;
    } catch {
        return false;
    }
}

export function proxy(request: NextRequest) {
    const loggedIn = isLoggedIn(request);

    // Protected routes that require authentication
    const protectedRoutes = ["/blog/create-blog"];
    const isProtectedRoute = protectedRoutes.some(route =>
        request.nextUrl.pathname.startsWith(route)
    );

    // Auth routes that should redirect if already logged in
    const authRoutes = ["/login", "/signup"];
    const isAuthRoute = authRoutes.some(route =>
        request.nextUrl.pathname.startsWith(route)
    );

    // If accessing protected route without token, redirect to login
    if (isProtectedRoute && !loggedIn) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
        return NextResponse.redirect(loginUrl);
    }

    // If accessing auth routes with token, redirect to blog
    if (isAuthRoute && loggedIn) {
        return NextResponse.redirect(new URL("/blog", request.url));
    }

    return NextResponse.next();
}


export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (public folder)
         */
        "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
