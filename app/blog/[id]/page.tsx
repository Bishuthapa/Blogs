import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Article from "@/components/blogs/Article";
import { getAllPosts, getPublishedPost } from "@/lib/posts";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { parsePostSlug, postPath, postSlug } from "@/lib/slug";

// Do not read cookies here: it would stop this page from being cached.
// Authors see drafts at /blog/preview/[id].
export const revalidate = 3600;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getAllPosts()).map((post) => ({ id: postSlug(post) }));
}

async function loadPost(params: Props["params"]) {
  const parsed = parsePostSlug((await params).id);
  if (!parsed) notFound();

  const post = await getPublishedPost(parsed.id);
  if (!post) notFound();

  // Old id-only links and links with a previous title move to the current URL.
  if (parsed.slug !== postSlug(post)) permanentRedirect(postPath(post));
  return post;
}

function describe(excerpt: string) {
  const text = excerpt.replace(/\s+/g, " ").trim();
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost(params);
  const description = describe(post.excerpt);
  const url = postPath(post);

  return {
    title: post.title,
    description,
    keywords: post.tags,
    authors: [
      {
        name: post.author.username,
        url: post.author.id ? `/blog/profile/${post.author.id}` : undefined,
      },
    ],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url,
      title: post.title,
      description,
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt,
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title: post.title, description },
  };
}

export default async function Page({ params }: Props) {
  const post = await loadPost(params);
  const url = `${SITE_URL}${postPath(post)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: describe(post.excerpt),
    image: `${url}/opengraph-image`,
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    keywords: post.tags,
    mainEntityOfPage: url,
    author: {
      "@type": "Person",
      name: post.author.username,
      url: post.author.id ? `${SITE_URL}/blog/profile/${post.author.id}` : undefined,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escaping "<" stops post text from closing the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Article post={post} />
    </>
  );
}
