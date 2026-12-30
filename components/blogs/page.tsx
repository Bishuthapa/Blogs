import Link from "next/link";
import PostList from "@/components/PostList";
import { getBlogs } from "@/lib/get-blogs";
import { BlogWithAuthor } from "@/types";

export default async function HomePage() {
  let posts: BlogWithAuthor[] | null = null;
  try {
    posts = await getBlogs();
  } catch (e) {
    console.error("Failed to fetch blogs:", e);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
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

      <section aria-label="Latest posts" className="pt-10">
        {posts === null ? (
          <p className="text-muted">Posts could not be loaded. Refresh the page to try again.</p>
        ) : posts.length === 0 ? (
          <p className="text-muted">No posts yet. Yours could be the first.</p>
        ) : (
          <PostList posts={posts} />
        )}
      </section>
    </main>
  );
}
