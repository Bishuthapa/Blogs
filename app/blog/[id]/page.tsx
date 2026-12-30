import { Blog } from "@/core/models/Blog.model";
import "@/core/models/User.model"; 
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import PostBody from "@/components/PostBody";
import { formatDate, readingMinutes } from "@/lib/text";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) return notFound();

  let blog;
  try {
    await connectDB();
    blog = await Blog.findById(id).populate("author", "username").lean();
  } catch (e) {
    console.error("Render Error:", e);
    return notFound();
  }

  if (!blog) return notFound();

  const user = await getCurrentUser();
  const isAuthor = !!user && String(blog.author?._id) === user.id;
  if (!blog.published && !isAuthor) return notFound();

  const authorName = blog.author?.username || "Anonymous";

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-8 sm:px-6">
      <div className="flex items-center justify-between text-sm">
        <Link href="/blog" className="-ml-1 inline-flex items-center gap-1 text-muted hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> All posts
        </Link>
        {isAuthor && (
          <Link
            href={`/blog/${id}/edit`}
            className="rounded-full border border-line px-4 py-1.5 font-medium hover:border-foreground/40"
          >
            Edit
          </Link>
        )}
      </div>

      <article className="pt-10">
        <header className="mb-10 border-b border-line pb-8">
          {!blog.published && (
            <p className="mb-4 text-sm font-medium text-accent">Draft. Only you can see this.</p>
          )}
          <h1 className="break-words text-4xl font-bold leading-tight tracking-tight sm:text-5xl sm:leading-tight">
            {blog.title}
          </h1>
          <p className="mt-5 flex flex-wrap gap-x-2 text-sm text-muted">
            {blog.author ? (
              <Link href={`/blog/profile/${blog.author._id}`} className="font-medium text-foreground hover:text-accent">
                {authorName}
              </Link>
            ) : (
              <span>{authorName}</span>
            )}
            <span aria-hidden>·</span>
            <time dateTime={new Date(blog.createdAt).toISOString()}>
              {formatDate(blog.createdAt)}
            </time>
            <span aria-hidden>·</span>
            <span>{readingMinutes(blog.content)} min read</span>
          </p>
          {blog.tags?.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {blog.tags.map((tag: string) => (
                <li key={tag} className="rounded-full border border-line px-3 py-1 text-sm">
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </header>

        <PostBody content={blog.content} />
      </article>
    </main>
  );
}
