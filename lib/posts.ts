import mongoose, { type PipelineStage } from "mongoose";
import { revalidateTag, unstable_cache } from "next/cache";
import { Blog } from "@/core/models/Blog.model";
import connectDB from "@/lib/db";
import type { Post, PostSummary } from "@/types";

export const POSTS_PER_PAGE = 12;

const POSTS_TAG = "posts";
const EXCERPT_LENGTH = 300;
// Writes clear the cache at once. This is only a safety net for direct database edits.
const CACHE_OPTIONS = { tags: [POSTS_TAG], revalidate: 3600 };

/** Call after any create, edit or delete so readers see the change on their next visit. */
export function revalidatePosts() {
  revalidateTag(POSTS_TAG, { expire: 0 });
}

const NEWEST_FIRST: PipelineStage = { $sort: { createdAt: -1 } };

async function findPosts<T extends PostSummary>(
  stages: PipelineStage[],
  text: Record<string, unknown>
): Promise<T[]> {
  await connectDB();
  const rows = await Blog.aggregate([
    ...stages,
    { $lookup: { from: "users", localField: "author", foreignField: "_id", as: "authorDoc" } },
    { $unwind: { path: "$authorDoc", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        title: 1,
        tags: 1,
        published: 1,
        createdAt: 1,
        updatedAt: 1,
        author: 1,
        username: "$authorDoc.username",
        ...text,
      },
    },
  ]);

  // Plain strings only: cached values are stored as JSON.
  return rows.map(({ _id, author, username, createdAt, updatedAt, ...rest }) => ({
    ...rest,
    id: String(_id),
    tags: rest.tags ?? [],
    createdAt: new Date(createdAt).toISOString(),
    updatedAt: new Date(updatedAt ?? createdAt).toISOString(),
    author: { id: String(author), username: username || "Anonymous" },
  })) as T[];
}

const excerpt = { excerpt: { $substrCP: ["$content", 0, EXCERPT_LENGTH] } };
const fullText = { ...excerpt, content: 1 };

/** One page of published posts, newest first. */
export const getPostsPage = unstable_cache(
  async (page: number) => {
    // One extra row tells us whether there is a next page.
    const rows = await findPosts<PostSummary>(
      [
        { $match: { published: true } },
        NEWEST_FIRST,
        { $skip: (page - 1) * POSTS_PER_PAGE },
        { $limit: POSTS_PER_PAGE + 1 },
      ],
      excerpt
    );
    return { posts: rows.slice(0, POSTS_PER_PAGE), hasNext: rows.length > POSTS_PER_PAGE };
  },
  ["posts-page"],
  CACHE_OPTIONS
);

/** Every published post without its full text, for the sitemap, RSS feed and prerendering. */
export const getAllPosts = unstable_cache(
  () => findPosts<PostSummary>([{ $match: { published: true } }, NEWEST_FIRST], excerpt),
  ["posts-all"],
  CACHE_OPTIONS
);

export const getPublishedPost = unstable_cache(
  async (id: string) => {
    const [post] = await findPosts<Post>(
      [{ $match: { _id: new mongoose.Types.ObjectId(id), published: true } }],
      fullText
    );
    return post ?? null;
  },
  ["post"],
  CACHE_OPTIONS
);

export const getAuthorPosts = unstable_cache(
  (authorId: string) =>
    findPosts<PostSummary>(
      [{ $match: { author: new mongoose.Types.ObjectId(authorId), published: true } }, NEWEST_FIRST],
      excerpt
    ),
  ["posts-author"],
  CACHE_OPTIONS
);

/** Includes drafts, so it is never cached. Only call it for the logged-in author. */
export function getOwnPosts(authorId: string) {
  return findPosts<PostSummary>(
    [{ $match: { author: new mongoose.Types.ObjectId(authorId) } }, NEWEST_FIRST],
    excerpt
  );
}

/** Published or draft, never cached. Returns null unless the post belongs to this author. */
export async function getOwnPost(id: string, authorId: string) {
  const [post] = await findPosts<Post>(
    [
      {
        $match: {
          _id: new mongoose.Types.ObjectId(id),
          author: new mongoose.Types.ObjectId(authorId),
        },
      },
    ],
    fullText
  );
  return post ?? null;
}
