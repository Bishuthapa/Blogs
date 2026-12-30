import { getAllPosts } from "@/lib/posts";
import { FEED_PATH, SITE_NAME, SITE_URL } from "@/lib/site";
import { postPath } from "@/lib/slug";

export const dynamic = "force-static";
export const revalidate = 3600;

const MAX_ITEMS = 50;

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};
const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => ENTITIES[char]);

export async function GET() {
  const posts = (await getAllPosts()).slice(0, MAX_ITEMS);

  const items = posts
    .map((post) => {
      const url = `${SITE_URL}${postPath(post)}`;
      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="false">${post.id}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <dc:creator>${escapeXml(post.author.username)}</dc:creator>
      <pubDate>${new Date(post.createdAt).toUTCString()}</pubDate>
    </item>`;
    })
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>Thoughts, ideas, and stories worth sharing.</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}${FEED_PATH}" rel="self" type="application/rss+xml"/>${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
