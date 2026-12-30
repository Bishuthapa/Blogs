import type { Metadata } from "next";
import mongoose from "mongoose";
import { notFound } from "next/navigation";
import Article from "@/components/blogs/Article";
import { getCurrentUser } from "@/lib/auth";
import { getOwnPost } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Draft preview",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isObjectIdOrHexString(id)) notFound();

  const user = await getCurrentUser();
  const post = user && (await getOwnPost(id, user.id));
  if (!post) notFound();

  return <Article post={post} />;
}
