import Link from "next/link";
import { ChevronLeft, Calendar, Clock } from "lucide-react";
import type { Post } from "@/types";

export default function Article({ post }: { post: Post }) {
  return (
    <div className="min-h-screen font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 z-10 border-b backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center">
          <Link href="/" className="flex items-center text-sm font-medium transition-all hover:opacity-70">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back
          </Link>
        </div>
      </nav>

      <article className="max-w-3xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6 leading-[1.1]">
            {post.title}
          </h1>

          <div className="flex items-center gap-4">
            {/* Avatar Placeholder */}
            <div className="h-12 w-12 rounded-full border flex items-center justify-center text-lg font-bold shadow-sm border-amber-600">
              {post.author.username[0].toUpperCase()}
            </div>

            <div>
              <Link href={`/blog/profile/${post.author.id}`} className="text-sm font-bold">
                {post.author.username}
              </Link>
              <div className="flex items-center gap-3 text-xs opacity-60 mt-0.5">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  6 min read
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Body Content */}
        <section className="prose prose-lg max-w-none">
          {post.content.split("\n").map((paragraph, index) =>
            paragraph ? (
              <p key={index} className="mb-6 leading-relaxed text-lg">
                {paragraph}
              </p>
            ) : (
              <br key={index} />
            )
          )}
        </section>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 border rounded-full text-sm opacity-70">
            <span className="w-2 h-2 rounded-full bg-current opacity-50 animate-pulse"></span>
            {post.published ? "Published in Article Feed" : "Draft, only visible to you"}
          </div>
        </footer>
      </article>
    </div>
  );
}
