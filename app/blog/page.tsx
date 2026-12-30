import type { Metadata } from "next";
import HomePage from "@/components/blogs/page";

export const revalidate = 3600;
// Same content as the homepage, so search engines are pointed there.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function BlogIndex() {
  return <HomePage />;
}
