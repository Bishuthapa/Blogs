import type { Metadata } from "next";
import PostEditor from "@/components/editor";

export const metadata: Metadata = { title: "Write a post", robots: { index: false } };

export default function Page() {
  return <PostEditor />;
}
