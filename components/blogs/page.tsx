import Link from "next/link";
import PostList from "@/components/PostList";
import { getPostsPage } from "@/lib/posts";

export default async function HomePage({ page = 1 }: { page?: number }) {
  // Let database errors through: Next.js then keeps serving the last good page
  // instead of caching an error or an empty list.
  const { posts, hasNext } = await getPostsPage(page);
  const pageLink = "font-medium text-muted hover:text-foreground";

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
      {page === 1 ? (
        <header className="border-b border-line pb-12 pt-14 sm:pt-20">
          <h1 className="max-w-xl text-balance text-4xl font-bold leading-tight tracking-tight sm:text-5xl sm:leading-tight">
            Thoughts, ideas and stories worth sharing.
          </h1>
          <Link
            href="/blog/create-blog"
            className="mt-7 inline-block rounded-full bg-foreground px-5 py-2 font-medium text-background hover:opacity-85"
          >
            Write a post
          </Link>
        </header>
      ) : (
        <h1 className="border-b border-line pb-8 pt-12 text-3xl font-bold tracking-tight">Posts, page {page}</h1>
      )}

      <section aria-label={page === 1 ? "Latest posts" : "Posts"} className="pt-10">
        {posts.length === 0 ? (
          <p className="text-muted">No posts yet. Yours could be the first.</p>
        ) : (
          <PostList posts={posts} />
        )}
      </section>

      {(page > 1 || hasNext) && (
        <nav aria-label="Pages" className="flex justify-between border-t border-line pt-6 text-sm">
          {page > 1 ? (
            <Link href={page === 2 ? "/blog" : `/blog/page/${page - 1}`} className={pageLink}>
              Newer posts
            </Link>
          ) : (
            <span />
          )}
          {hasNext && (
            <Link href={`/blog/page/${page + 1}`} className={pageLink}>
              Older posts
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
