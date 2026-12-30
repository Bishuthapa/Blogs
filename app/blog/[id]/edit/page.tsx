import type { Metadata } from "next";
import mongoose from "mongoose";
import { notFound, redirect } from "next/navigation";
import PostEditor from "@/components/editor";
import { Blog } from "@/core/models/Blog.model";
import { getCurrentUser } from "@/lib/auth";
import connectDB from "@/lib/db";

export const metadata: Metadata = { title: "Edit post", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/login?redirect=/blog/${id}/edit`);

  await connectDB();
  const blog = await Blog.findOne({ _id: id, author: user.id }).lean();
  if (!blog) notFound();

  return (
    <PostEditor
      post={{
        id,
        title: blog.title,
        content: blog.content,
        tags: [...(blog.tags ?? [])],
        published: blog.published,
      }}
    />
  );
}
