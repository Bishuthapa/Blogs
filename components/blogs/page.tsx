import UnderDevelopment from "@/components/under-construction";
import Link from "next/link";
import { getPostsPage } from "@/lib/posts";
import { postPath } from "@/lib/slug";

export default async function HomePage({ page = 1 }: { page?: number }) {
  const isLive = true;

  // Let database errors through: Next.js then keeps serving the last good page
  // instead of caching an empty list.
  const { posts, hasNext } = await getPostsPage(page);

  return isLive ? (
    <div className="min-h-screen  ">
      <header className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
      
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((blog) => (
            <article
              key={blog.id}
              className="group relative rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border  border-amber-600"
            >
              <div className="absolute top-0 left-0 right-0 h-1  opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="p-6">
                <h2 className="text-2xl font-bold  mb-3  line-clamp-2">
                  {blog.title}
                </h2>

                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold text-amber-600 border border-amber-600">
                    {blog.author.username[0].toUpperCase()}
                  </div>
                  <Link 
                    href={`/blog/profile/${blog.author.id}`} className="text-sm ">
                    {blog.author.username}
                  </Link>
                </div>
                <div className="flex items-center gap-4 text-xs  mb-4">
                  <time dateTime={blog.createdAt}>{new Date(blog.createdAt).toLocaleDateString()}</time>
                  <span>•</span>
                  <span>5 min read</span>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  {blog.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium">
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="leading-relaxed line-clamp-3 mb-4">
                  {blog.excerpt}
                </p>

                
                <div className="flex items-center font-medium text-sm group-hover:gap-2 transition-all">
                  <Link href={postPath(blog)} className="hover:underline hover:text-amber-700">Read more </Link>
                  <svg
                    className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </article>
          ))}
        </div>

        {(page > 1 || hasNext) && (
          <nav aria-label="Pages" className="mt-12 flex justify-between text-sm font-medium">
            {page > 1 ? (
              <Link href={page === 2 ? "/blog" : `/blog/page/${page - 1}`} className="hover:underline hover:text-amber-700">
                Newer posts
              </Link>
            ) : (
              <span />
            )}
            {hasNext && (
              <Link href={`/blog/page/${page + 1}`} className="hover:underline hover:text-amber-700">
                Older posts
              </Link>
            )}
          </nav>
        )}
      </main>
    </div>
  ) : (
    <UnderDevelopment />
  );
}