import "@/core/models/User.model";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import Link from "next/link";
import { getUsersBlogs } from "@/lib/hora";
import { getCurrentUser } from "@/lib/auth";
import { BlogWithAuthor } from "@/types";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) return notFound();

        // Authors see their own drafts; everyone else sees published posts only.
        const user = await getCurrentUser();
        const blogs = await getUsersBlogs({ id, includeDrafts: user?.id === id });

        if (!blogs) return notFound();

        return (
            <div className="min-h-screen font-sans">
                <div className="min-h-screen  ">
                    <header className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8">

                    </header>

                    <main className="max-w-6xl mx-auto px-4 pb-16 sm:px-6 lg:px-8">
                        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {blogs.map((blog: BlogWithAuthor) => (
                                <article
                                    key={blog._id}
                                    className="group relative rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border"
                                >
                                    <div className="absolute top-0 left-0 right-0 h-1  opacity-0 group-hover:opacity-100 transition-opacity" />

                                    <div className="p-6">
                                        <h2 className="text-2xl font-bold  mb-3  line-clamp-2">
                                            {blog.title}
                                        </h2>

                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="w-8 h-8 rounded-fullflex items-center justify-center text-sm font-semibold">
                                                {blog.author.username?.[0] || 'A'}
                                            </div>
                                            <span className="text-sm ">
                                                {blog.author.username || blog.author._id}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs  mb-4">
                                            <time>{new Date(blog.createdAt).toLocaleDateString()}</time>
                                            <span>•</span>
                                            <span>5 min read</span>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mt-4">
                                            {blog.tags?.map((tag: string) => (
                                                <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <p className="leading-relaxed line-clamp-3 mb-4">
                                            {blog.content}
                                        </p>


                                        <div className="flex items-center font-medium text-sm group-hover:gap-2 transition-all">
                                            <Link href={`/blog/${blog._id}`} className="hover:underline hover:text-amber-700">Read more </Link>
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
                    </main>
                </div>
            </div>
        );
}   