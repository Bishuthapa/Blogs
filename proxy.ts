
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
    const token = request.cookies.get("token")?.value;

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
    if (isProtectedRoute && !token) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
        return NextResponse.redirect(loginUrl);
    }

    // If accessing auth routes with token, redirect to blog
    if (isAuthRoute && token) {
        return NextResponse.redirect(new URL("/blog", request.url));
    }

    return NextResponse.next();
}


export const config = {
    // Only the routes checked above. Running on every page would slow down cached ones.
    matcher: ["/blog/create-blog/:path*", "/login/:path*", "/signup/:path*"],
};
