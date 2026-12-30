import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";
import { postPath } from "@/lib/slug";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();

  return [
    { url: SITE_URL, lastModified: posts[0]?.createdAt },
    ...posts.map((post) => ({
      url: `${SITE_URL}${postPath(post)}`,
      lastModified: post.updatedAt,
    })),
  ];
}
