import { NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth";

/** Tells the browser who is logged in, so pages themselves can stay cached. */
export async function GET() {
    const user = await getCurrentUser();
    return NextResponse.json(
        { id: user?.id ?? null, isAdmin: user !== null && isAdmin(user) },
        { headers: { "Cache-Control": "private, no-store" } }
    );
}
