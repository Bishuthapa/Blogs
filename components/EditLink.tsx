"use client";

import Link from "next/link";
import { useUserId } from "@/lib/use-user";

/** Shown to the author only. The edit page and the API check ownership again. */
export default function EditLink({ postId, authorId }: { postId: string; authorId: string | null }) {
  const userId = useUserId();
  if (!userId || userId !== authorId) return null;

  return (
    <Link
      href={`/blog/${postId}/edit`}
      className="rounded-full border border-line px-4 py-1.5 font-medium hover:border-foreground/40"
    >
      Edit
    </Link>
  );
}
