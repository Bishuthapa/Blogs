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
