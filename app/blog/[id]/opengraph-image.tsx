import { notFound } from "next/navigation";
import { OG_SIZE, renderOgImage } from "@/lib/og-image";
import { getPublishedPost } from "@/lib/posts";
import { parsePostSlug } from "@/lib/slug";

export const revalidate = 3600;
export const alt = "Post title";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const parsed = parsePostSlug((await params).id);
  const post = parsed && (await getPublishedPost(parsed.id));
  if (!post) notFound();
  return renderOgImage(post.title, `By ${post.author.username}`);
}
