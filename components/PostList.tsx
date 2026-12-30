import Link from "next/link";
import { formatDate, readingMinutes, toPlainText } from "@/lib/text";
import { BlogWithAuthor } from "@/types";

type Props = { posts: BlogWithAuthor[]; showAuthor?: boolean };

export default function PostList({ posts, showAuthor = true }: Props) {
  return (
    <ul className="divide-y divide-line">
      {posts.map((post) => (
        <li key={String(post._id)} className="py-8 first:pt-0">
          <article>
            <h2 className="break-words text-2xl font-bold leading-snug tracking-tight">
              <Link href={`/blog/${post._id}`} className="hover:text-accent">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 line-clamp-2 break-words leading-relaxed text-muted">
              {toPlainText(post.content).slice(0, 300)}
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
                  {post.author.username ? (
                    <Link
                      href={`/blog/profile/${post.author._id}`}
                      className="font-medium text-foreground hover:text-accent"
                    >
                      {post.author.username}
                    </Link>
                  ) : (
                    <span>Anonymous</span>
                  )}
                  <span aria-hidden>·</span>
                </>
              )}
              <time dateTime={new Date(post.createdAt).toISOString()}>{formatDate(post.createdAt)}</time>
              <span aria-hidden>·</span>
              <span>{readingMinutes(post.content)} min read</span>
              {post.tags?.slice(0, 3).map((tag) => (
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
