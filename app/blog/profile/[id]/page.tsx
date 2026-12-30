import type { Metadata } from "next";
import { cache } from "react";
import mongoose from "mongoose";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostList from "@/components/PostList";
import { User } from "@/core/models/User.model";
import { getCurrentUser } from "@/lib/auth";
import connectDB from "@/lib/db";
import { getUsersBlogs } from "@/lib/hora";
import { formatDate } from "@/lib/text";
import { BlogWithAuthor } from "@/types";

type Props = { params: Promise<{ id: string }> };

const getAuthor = cache(async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectDB();
  return User.findById(id).select("username createdAt").lean();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await getAuthor((await params).id);
  return { title: author ? `Posts by ${author.username}` : "Author not found" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const author = await getAuthor(id);
  if (!author) notFound();

  // Authors see their own drafts; everyone else sees published posts only.
  const user = await getCurrentUser();
  const isOwner = user?.id === id;
  const posts: BlogWithAuthor[] = await getUsersBlogs({ id, includeDrafts: isOwner });

  const published = posts.filter((post) => post.published).length;
  const drafts = posts.length - published;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-4 border-b border-line pb-10 pt-12">
        <div
          aria-hidden
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-2xl font-bold"
        >
          {author.username.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-3xl font-bold tracking-tight">{author.username}</h1>
          <p className="mt-1 text-sm text-muted">
            {published} {published === 1 ? "post" : "posts"}
            {drafts > 0 && ` · ${drafts} ${drafts === 1 ? "draft" : "drafts"}`}
            {author.createdAt && ` · Joined ${formatDate(author.createdAt)}`}
          </p>
        </div>
      </header>

      <section aria-label="Posts" className="pt-10">
        {posts.length > 0 ? (
          <PostList posts={posts} showAuthor={false} />
        ) : isOwner ? (
          <p className="text-muted">
            You haven&apos;t written anything yet.{" "}
            <Link href="/blog/create-blog" className="font-medium text-accent underline underline-offset-4">
              Write your first post
            </Link>
          </p>
        ) : (
          <p className="text-muted">No published posts yet.</p>
        )}
      </section>
    </main>
  );
}
