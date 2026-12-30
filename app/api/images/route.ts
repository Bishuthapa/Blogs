import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { Upload } from "@/core/models/Upload.model";
import { User } from "@/core/models/User.model";
import { getCurrentUser } from "@/lib/auth";
import connectDB from "@/lib/db";
import { detectImageType, IMAGE_EXTENSIONS, MAX_IMAGE_BYTES } from "@/lib/image-file";
import { uploadLimitReached } from "@/lib/upload-limits";

const ONE_YEAR = 365 * 24 * 60 * 60;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });
const tooLarge = () => fail(413, "This picture is larger than 4 MB.");

/** Stores one picture for a post. The request body is the file itself. */
export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) return fail(401, "Unauthorized. Please login first.");

        // Browsers cannot send this type from another site without asking first.
        if (request.headers.get("content-type") !== "application/octet-stream") {
            return fail(415, "Send the picture as application/octet-stream.");
        }
        // Vercel sets the store id when a store is connected; the token is for other setups.
        if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
            return fail(503, "Picture upload is not set up on this site yet.");
        }
        if (Number(request.headers.get("content-length")) > MAX_IMAGE_BYTES) return tooLarge();

        await connectDB();
        if (!(await User.exists({ _id: user.id }))) {
            return fail(404, "User not found. Please login again.");
        }

        const file = Buffer.from(await request.arrayBuffer());
        if (file.length > MAX_IMAGE_BYTES) return tooLarge();
        const type = detectImageType(file);
        if (!type) return fail(415, "Only JPEG, PNG, WebP and GIF pictures can be added.");

        const limit = await uploadLimitReached(user.id, file.length);
        if (limit) return fail(429, limit);

        // Counted before storing, so several uploads at once cannot all slip past the limit.
        const record = await Upload.create({ user: user.id, size: file.length });
        try {
            const { url } = await put(`posts/image.${IMAGE_EXTENSIONS[type]}`, file, {
                access: "public",
                addRandomSuffix: true,
                contentType: type,
                // Every picture gets its own address, so browsers may keep it.
                cacheControlMaxAge: ONE_YEAR,
            });
            return NextResponse.json({ url }, { status: 201 });
        } catch (error) {
            await Upload.deleteOne({ _id: record._id });
            throw error;
        }
    } catch (error) {
        console.error("POST /api/images error:", error);
        return fail(500, "The picture could not be stored. Try again in a moment.");
    }
}
