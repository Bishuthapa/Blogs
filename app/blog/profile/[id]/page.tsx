import type { Metadata } from "next";
import mongoose from "mongoose";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostList from "@/components/PostList";
import { getCurrentUser } from "@/lib/auth";
import { getAuthor, getAuthorPosts, getOwnPosts } from "@/lib/posts";
import { formatDate } from "@/lib/text";

type Props = { params: Promise<{ id: string }> };

async function loadAuthor(id: string) {
  return mongoose.isObjectIdOrHexString(id) ? getAuthor(id) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const author = await loadAuthor(id);
  if (!author) return { title: "Author not found" };
  return {
    title: `Posts by ${author.username}`,
    alternates: { canonical: `/blog/profile/${id}` },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const author = await loadAuthor(id);
  if (!author) notFound();

  // Authors see their own drafts; everyone else sees published posts only.
  const user = await getCurrentUser();
  const isOwner = user?.id === id;
  const posts = isOwner ? await getOwnPosts(id) : await getAuthorPosts(id);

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
            {author.joinedAt && ` · Joined ${formatDate(author.joinedAt)}`}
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
