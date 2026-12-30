import Link from "next/link";
import { postPath } from "@/lib/slug";
import { formatDate } from "@/lib/text";
import type { PostSummary } from "@/types";

type Props = { posts: PostSummary[]; showAuthor?: boolean };

export default function PostList({ posts, showAuthor = true }: Props) {
  return (
    <ul className="divide-y divide-line">
      {posts.map((post) => (
        <li key={post.id} className="py-8 first:pt-0">
          <article>
            <h2 className="break-words text-2xl font-bold leading-snug tracking-tight">
              <Link href={post.published ? postPath(post) : `/blog/preview/${post.id}`} className="hover:text-accent">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 line-clamp-2 break-words leading-relaxed text-muted">
              {post.excerpt}
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              {!post.published && (
                <>
                  <span className="font-medium text-accent">Draft</span>
                  <span aria-hidden>·</span>
                </>
              )}
              {showAuthor && (
                <>
                  {post.author.id ? (
                    <Link
                      href={`/blog/profile/${post.author.id}`}
                      className="font-medium text-foreground hover:text-accent"
                    >
                      {post.author.username}
                    </Link>
                  ) : (
                    <span>{post.author.username}</span>
                  )}
                  <span aria-hidden>·</span>
                </>
              )}
              <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
              <span aria-hidden>·</span>
              <span>{post.readingMinutes} min read</span>
              {post.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="rounded-full border border-line px-2.5 py-0.5">
                  {tag}
                </span>
              ))}
            </p>
          </article>
        </li>
      ))}
    </ul>
  );
}
