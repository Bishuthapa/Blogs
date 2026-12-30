import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export interface TokenData {
    id: string;
    username: string;
    email: string;
}

/**
 * Read and verify the login cookie of the current request.
 * Works in route handlers and in server components.
 * @returns Token data if valid, null otherwise
 */
export async function getCurrentUser(): Promise<TokenData | null> {
    const token = (await cookies()).get("token")?.value;
    if (!token) return null;

    const secret = process.env.TOKEN_SECRET;
    if (!secret) {
        throw new Error("TOKEN_SECRET is not configured");
    }

    try {
        return jwt.verify(token, secret) as TokenData;
    } catch {
        return null;
    }
}

/**
 * Whether this user may delete other people's published posts.
 * Admins are listed by user id in the ADMIN_USER_IDS setting, separated by commas.
 * It is read on every call and kept out of the login token, so removing an id
 * also affects people who are still logged in. Without the setting nobody is admin.
 */
export function isAdmin(user: TokenData): boolean {
    const adminIds = (process.env.ADMIN_USER_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean);
    return adminIds.includes(user.id);
}
