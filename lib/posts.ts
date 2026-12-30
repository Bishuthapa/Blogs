import mongoose, { type PipelineStage } from "mongoose";
import { revalidateTag, unstable_cache } from "next/cache";
import { Blog } from "@/core/models/Blog.model";
import { User } from "@/core/models/User.model";
import connectDB from "@/lib/db";
import { readingMinutes, toPlainText } from "@/lib/text";
import type { Post, PostSummary } from "@/types";

export const POSTS_PER_PAGE = 12;

const POSTS_TAG = "posts";
const EXCERPT_LENGTH = 300;
// Cached data can outlive a build. A new key per build stops a deploy from bringing
// back deleted or unpublished posts, or data in an older shape. Set in next.config.ts.
const VERSION = process.env.CACHE_VERSION ?? "dev";
// Writes clear the cache at once. The hour is only a safety net for direct database edits.
const CACHE_OPTIONS = { tags: [POSTS_TAG], revalidate: 3600 };

/** Call after any create, edit or delete so readers see the change on their next visit. */
export function revalidatePosts() {
  revalidateTag(POSTS_TAG, { expire: 0 });
}

const NEWEST_FIRST: PipelineStage = { $sort: { createdAt: -1 } };

async function findPosts(stages: PipelineStage[]): Promise<Post[]> {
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
        content: 1,
        username: "$authorDoc.username",
      },
    },
  ]);

  // Plain strings only: cached values are stored as JSON.
  return rows.map(({ _id, author, username, createdAt, updatedAt, ...rest }) => ({
    ...rest,
    id: String(_id),
    excerpt: toPlainText(rest.content).slice(0, EXCERPT_LENGTH),
    readingMinutes: readingMinutes(rest.content),
    tags: rest.tags ?? [],
    createdAt: new Date(createdAt).toISOString(),
    updatedAt: new Date(updatedAt ?? createdAt).toISOString(),
    author: { id: username ? String(author) : null, username: username || "Anonymous" },
  }));
}

/** Lists do not need full texts, so they are neither cached nor sent to pages. */
async function findSummaries(stages: PipelineStage[]): Promise<PostSummary[]> {
  return (await findPosts(stages)).map((post) => {
    const summary: PostSummary & { content?: string } = { ...post };
    delete summary.content;
    return summary;
  });
}

/** One page of published posts, newest first. */
export const getPostsPage = unstable_cache(
  async (page: number) => {
    // One extra row tells us whether there is a next page.
    const rows = await findSummaries(
      [
        { $match: { published: true } },
        NEWEST_FIRST,
        { $skip: (page - 1) * POSTS_PER_PAGE },
        { $limit: POSTS_PER_PAGE + 1 },
      ]
    );
    return { posts: rows.slice(0, POSTS_PER_PAGE), hasNext: rows.length > POSTS_PER_PAGE };
  },
  ["posts-page", VERSION],
  CACHE_OPTIONS
);

/** Every published post without its full text, for the sitemap, RSS feed and prerendering. */
export const getAllPosts = unstable_cache(
  () => findSummaries([{ $match: { published: true } }, NEWEST_FIRST]),
  ["posts-all", VERSION],
  CACHE_OPTIONS
);

export const getPublishedPost = unstable_cache(
  async (id: string) => {
    const [post] = await findPosts(
      [{ $match: { _id: new mongoose.Types.ObjectId(id), published: true } }]
    );
    return post ?? null;
  },
  ["post", VERSION],
  CACHE_OPTIONS
);

export const getAuthorPosts = unstable_cache(
  (authorId: string) =>
    findSummaries(
      [{ $match: { author: new mongoose.Types.ObjectId(authorId), published: true } }, NEWEST_FIRST]
    ),
  ["posts-author", VERSION],
  CACHE_OPTIONS
);

export const getAuthor = unstable_cache(
  async (id: string) => {
    await connectDB();
    const user = await User.findById(id).select("username createdAt").lean();
    if (!user) return null;
    return {
      username: user.username,
      joinedAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
    };
  },
  ["author", VERSION],
  CACHE_OPTIONS
);

/** Includes drafts, so it is never cached. Only call it for the logged-in author. */
export function getOwnPosts(authorId: string) {
  return findSummaries(
    [{ $match: { author: new mongoose.Types.ObjectId(authorId) } }, NEWEST_FIRST]
  );
}

/** Published or draft, never cached. Returns null unless the post belongs to this author. */
export async function getOwnPost(id: string, authorId: string) {
  const [post] = await findPosts(
    [
      {
        $match: {
          _id: new mongoose.Types.ObjectId(id),
          author: new mongoose.Types.ObjectId(authorId),
        },
      },
    ]
  );
  return post ?? null;
}
