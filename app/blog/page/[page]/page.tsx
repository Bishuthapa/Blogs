import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import HomePage from "@/components/blogs/page";
import { getPostsPage } from "@/lib/posts";

export const revalidate = 3600;

type Props = { params: Promise<{ page: string }> };

// Pages are built on first visit, then cached.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  return { title: `Page ${page}`, alternates: { canonical: `/blog/page/${page}` } };
}

export default async function Page({ params }: Props) {
  const { page } = await params;
  if (page === "1") permanentRedirect("/blog");
  if (!/^[1-9]\d{0,3}$/.test(page)) notFound();

  const number = Number(page);
  const { posts } = await getPostsPage(number);
  if (posts.length === 0) notFound();

  return <HomePage page={number} />;
}
