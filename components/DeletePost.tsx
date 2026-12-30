"use client";

import { useRef, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useUserId } from "@/lib/use-user";

type Props = { postId: string; title: string; authorId: string | null };

/** Shown to the author only. The API checks ownership again. */
export default function DeletePost({ postId, title, authorId }: Props) {
  const userId = useUserId();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setError("");
    setDeleting(true);
    try {
      await axios.delete(`/api/blogs/${postId}`);
      toast.success("Post deleted");
      router.replace(`/blog/profile/${authorId}`);
      // Drop pages this browser already loaded that still list the post.
      router.refresh();
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      setError(
        status === 401
          ? "Your login expired. Log in again to delete this post."
          : status === 404
            ? "This post no longer exists."
            : "Could not delete the post. Check your connection and try again."
      );
      setDeleting(false);
    }
  };

  if (!userId || userId !== authorId) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          dialogRef.current?.showModal();
        }}
        className="rounded-full px-3 py-1.5 font-medium text-danger hover:bg-danger/10"
      >
        Delete
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-post-title"
        // Escape must not hide a delete that is still running.
        onCancel={(e) => deleting && e.preventDefault()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-background p-6 text-foreground backdrop:bg-black/50"
      >
        <h2 id="delete-post-title" className="text-xl font-bold tracking-tight">
          Delete this post?
        </h2>
        <p className="mt-3 break-words text-base leading-relaxed text-muted">
          “{title}” will be removed for everyone. This cannot be undone.
        </p>
        <p role="alert" className="mt-3 text-sm text-danger empty:hidden">
          {error}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            disabled={deleting}
            onClick={() => dialogRef.current?.close()}
            className="rounded-full border border-line px-4 py-2 font-medium hover:border-foreground/40 disabled:opacity-50"
          >
            Keep post
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="rounded-full bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800 disabled:opacity-50"
          >
            {deleting ? "Deleting…" : "Delete post"}
          </button>
        </div>
      </dialog>
    </>
  );
}
