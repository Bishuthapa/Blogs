"use client";

import dynamic from "next/dynamic";
import { useUserId } from "@/lib/use-user";
import type { ExistingPost } from "./PostEditor";

const Opening = () => <p className="mx-auto max-w-3xl px-4 py-16 text-muted sm:px-6">Opening the editor…</p>;

// Browser only: the editor reads unsaved writing from localStorage on first render.
const PostEditor = dynamic(() => import("./PostEditor"), { ssr: false, loading: Opening });

export default function Editor({ post }: { post?: ExistingPost }) {
  const userId = useUserId();

  if (userId === undefined) return <Opening />;
  if (userId === null) {
    return (
      <p className="mx-auto max-w-3xl px-4 py-16 text-muted sm:px-6">
        We could not confirm your login. Reload the page, or log in again.
      </p>
    );
  }
  return <PostEditor userId={userId} post={post} />;
}
