import { Blog } from "@/core/models/Blog.model"
import { User } from "@/core/models/User.model"
import { NextResponse } from "next/server"
import connectDB from "@/lib/db";
import { getBlogs } from "@/lib/get-blogs";
import { revalidatePosts } from "@/lib/posts";
import { getCurrentUser } from "@/lib/auth";
import { CreateBlogSchema } from "@/validators/blogSchema";

export async function GET() {
    try {
        return NextResponse.json(await getBlogs(), { status: 200 });
    } catch (e) {
        console.error("GET /api/blogs error:", e);
        return NextResponse.json({ error: "Failed to fetch blogs" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const tokenData = await getCurrentUser();
        if (!tokenData) {
            return NextResponse.json(
                { error: "Unauthorized. Please login first." },
                { status: 401 }
            );
        }

        await connectDB();
        const user = await User.findById(tokenData.id);
        if (!user) {
            return NextResponse.json(
                { error: "User not found. Please login again." },
                { status: 404 }
            );
        }

        const result = CreateBlogSchema.safeParse(await request.json().catch(() => null));
        if (!result.success) {
            return NextResponse.json(
                { error: result.error.issues[0].message },
                { status: 400 }
            );
        }

        const blog = await Blog.create({ ...result.data, author: user._id });
        revalidatePosts();
        return NextResponse.json(blog, { status: 201 });
    } catch (e) {
        console.error("POST /api/blogs error:", e);
        return NextResponse.json({ error: "Failed to create blog" }, { status: 500 });
    }
}
