import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import DeletePost from "@/components/DeletePost";
import EditLink from "@/components/EditLink";
import PostBody from "@/components/PostBody";
import { formatDate } from "@/lib/text";
import type { Post } from "@/types";

export default function Article({ post }: { post: Post }) {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-8 sm:px-6">
      <div className="flex min-h-9 items-center justify-between text-sm">
        <Link href="/blog" className="-ml-1 inline-flex items-center gap-1 text-muted hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> All posts
        </Link>
        <div className="flex items-center gap-2">
          <DeletePost postId={post.id} title={post.title} authorId={post.author.id} />
          <EditLink postId={post.id} authorId={post.author.id} />
        </div>
      </div>

      <article className="pt-10">
        <header className="mb-10 border-b border-line pb-8">
          {!post.published && (
            <p className="mb-4 text-sm font-medium text-accent">Draft. Only you can see this.</p>
          )}
          <h1 className="break-words text-4xl font-bold leading-tight tracking-tight sm:text-5xl sm:leading-tight">
            {post.title}
          </h1>
          <p className="mt-5 flex flex-wrap gap-x-2 text-sm text-muted">
            {post.author.id ? (
              <Link href={`/blog/profile/${post.author.id}`} className="font-medium text-foreground hover:text-accent">
                {post.author.username}
              </Link>
            ) : (
              <span>{post.author.username}</span>
            )}
            <span aria-hidden>·</span>
            <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
            <span aria-hidden>·</span>
            <span>{post.readingMinutes} min read</span>
          </p>
          {post.tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-line px-3 py-1 text-sm">
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </header>

        <PostBody content={post.content} />
      </article>
    </main>
  );
}
