import { Blog } from "@/core/models/Blog.model";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { revalidatePosts } from "@/lib/posts";
import { UpdateBlogSchema } from "@/validators/blogSchema";
import mongoose from "mongoose";

type RouteParams = { params: Promise<{ id: string }> };

const invalidId = () => NextResponse.json({ error: "Invalid blog ID format" }, { status: 400 });
const unauthorized = () => NextResponse.json({ error: "Unauthorized. Please login first." }, { status: 401 });
// Also returned for posts the user may not see or change, so drafts are not revealed.
const notFound = () => NextResponse.json({ error: "Blog not found" }, { status: 404 });

function serverError(action: string, error: unknown) {
    console.error(`${action} /api/blogs/[id] error:`, error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
}

export async function GET(request: Request, { params }: RouteParams) {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return invalidId();

    try {
        const user = await getCurrentUser();
        await connectDB();

        const blog = await Blog.findById(id);
        if (!blog) return notFound();
        if (!blog.published && String(blog.author) !== user?.id) return notFound();

        return NextResponse.json(blog, { status: 200 });
    } catch (error) {
        return serverError("GET", error);
    }
}

export async function PUT(request: Request, { params }: RouteParams) {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return invalidId();

    try {
        const user = await getCurrentUser();
        if (!user) return unauthorized();

        const result = UpdateBlogSchema.safeParse(await request.json().catch(() => null));
        if (!result.success) {
            return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
        }

        await connectDB();
        const updatedBlog = await Blog.findOneAndUpdate(
            { _id: id, author: user.id },
            { $set: result.data },
            { returnDocument: "after", runValidators: true }
        );
        if (!updatedBlog) return notFound();
        revalidatePosts();

        return NextResponse.json(updatedBlog, { status: 200 });
    } catch (error) {
        return serverError("PUT", error);
    }
}

export async function DELETE(request: Request, { params }: RouteParams) {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return invalidId();

    try {
        const user = await getCurrentUser();
        if (!user) return unauthorized();

        await connectDB();
        // Admins can remove anyone's published post. Other people's drafts stay private.
        const allowed = isAdmin(user) ? { $or: [{ author: user.id }, { published: true }] } : { author: user.id };
        const deletedBlog = await Blog.findOneAndDelete({ _id: id, ...allowed });
        if (!deletedBlog) return notFound();
        revalidatePosts();

        return NextResponse.json({ message: "Blog deleted successfully" }, { status: 200 });
    } catch (error) {
        return serverError("DELETE", error);
    }
}
