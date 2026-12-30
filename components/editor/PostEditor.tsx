"use client";

import { useRef, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PostBody from "@/components/PostBody";
import { postPath } from "@/lib/slug";
import { countWords, readingMinutes } from "@/lib/text";
import TagInput from "./TagInput";
import Toolbar, { handleShortcut } from "./Toolbar";

export type PostDraft = { title: string; content: string; tags: string[] };
export type ExistingPost = PostDraft & { id: string; published: boolean };

const EMPTY: PostDraft = { title: "", content: "", tags: [] };

/** Unsaved writing is kept in this browser until it reaches the server. */
function readLocal(key: string): PostDraft | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (typeof saved?.title !== "string" || typeof saved?.content !== "string" || !Array.isArray(saved?.tags)) return null;
    return { title: saved.title, content: saved.content, tags: saved.tags };
  } catch {
    return null;
  }
}

function writeLocal(key: string, draft: PostDraft | null): boolean {
  try {
    if (draft) localStorage.setItem(key, JSON.stringify(draft));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** A textarea that grows with its text: a hidden copy sets the height. */
function GrowingTextarea({ sizing, ...props }: React.ComponentProps<"textarea"> & { sizing: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)]">
      <div aria-hidden className={`invisible col-start-1 row-start-1 whitespace-pre-wrap break-words ${sizing}`}>
        {String(props.value)}{" "}
      </div>
      <textarea
        {...props}
        className={`col-start-1 row-start-1 w-full resize-none overflow-hidden bg-transparent break-words outline-none placeholder:text-muted/70 ${sizing}`}
      />
    </div>
  );
}

export type EditorProps = { userId: string; post?: ExistingPost };

export default function PostEditor({ userId, post }: EditorProps) {
  const router = useRouter();
  // Per account, so people sharing a browser do not see each other's writing.
  const storageKey = `post-draft:${userId}:${post?.id ?? "new"}`;
  const original: PostDraft = post ? { title: post.title, content: post.content, tags: post.tags } : EMPTY;

  const [restored, setRestored] = useState(() => readLocal(storageKey));
  const [draft, setDraft] = useState<PostDraft>(restored ?? original);
  const [status, setStatus] = useState<"" | "kept" | "not-kept">("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const update = (change: Partial<PostDraft>) => {
    const next = { ...draft, ...change };
    setDraft(next);
    setStatus(writeLocal(storageKey, next) ? "kept" : "not-kept");
  };

  const discard = () => {
    writeLocal(storageKey, null);
    setDraft(original);
    setRestored(null);
    setStatus("");
  };

  const save = async (published: boolean) => {
    const missing = !draft.title.trim() ? titleRef : !draft.content.trim() ? contentRef : null;
    if (missing) {
      toast.error(missing === titleRef ? "Add a title first" : "Write something first");
      setPreview(false);
      setTimeout(() => missing.current?.focus());
      return;
    }

    setSaving(true);
    try {
      const body = { ...draft, published };
      const res = post
        ? await axios.put(`/api/blogs/${post.id}`, body)
        : await axios.post("/api/blogs", body);
      writeLocal(storageKey, null);
      toast.success(!published ? "Draft saved" : post?.published ? "Post updated" : "Post published");
      const saved = { id: res.data._id, title: res.data.title };
      router.push(published ? postPath(saved) : `/blog/preview/${saved.id}`);
      router.refresh();
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        // Leaving the page is only safe once the writing is really stored.
        if (!writeLocal(storageKey, draft)) {
          setSaving(false);
          toast.error("Your login expired and this browser cannot keep your writing. Copy your text, then log in again.", {
            duration: 15000,
          });
          return;
        }
        toast.error("Your login expired. Log in again; your writing is kept in this browser.");
        await new Promise((resolve) => setTimeout(resolve, 2000));
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load refreshes the header
        window.location.assign(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      setSaving(false);
      const message = axios.isAxiosError(err) ? err.response?.data?.error : null;
      toast.error(message || "Could not save. Check your connection and try again.");
    }
  };

  const words = countWords(draft.content);
  const tab = (active: boolean) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${active ? "bg-foreground/10" : "text-muted hover:text-foreground"}`;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
      <h1 className="sr-only">{post ? "Edit post" : "Write a post"}</h1>

      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line bg-background px-4 py-3 sm:-mx-6 sm:px-6">
        <div role="group" aria-label="Editor view" className="flex gap-1">
          <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)} className={tab(!preview)}>
            Write
          </button>
          <button type="button" aria-pressed={preview} onClick={() => setPreview(true)} className={tab(preview)}>
            Preview
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span
            role="status"
            className={`mr-1 text-sm ${status === "not-kept" ? "text-danger" : "hidden text-muted sm:inline"}`}
          >
            {saving ? "Saving…" : { "": "", kept: "Kept in this browser", "not-kept": "Not saved" }[status]}
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={() => save(false)}
            className="rounded-full border border-line px-4 py-1.5 text-sm font-medium hover:border-foreground/40 disabled:opacity-50"
          >
            {post?.published ? "Unpublish" : "Save draft"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => save(true)}
            className="rounded-full bg-foreground px-4 py-1.5 text-sm font-medium text-background hover:opacity-85 disabled:opacity-50"
          >
            {post?.published ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {restored && (
        <p className="mt-4 flex flex-wrap items-center gap-x-3 rounded-lg bg-foreground/5 px-4 py-2.5 text-sm">
          We restored your unsaved writing.
          <button type="button" disabled={saving} onClick={discard} className="font-medium text-accent underline underline-offset-4">
            {post ? "Go back to the saved version" : "Start fresh"}
          </button>
        </p>
      )}

      {preview ? (
        <article className="pt-10">
          <h2 className="mb-8 break-words text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            {draft.title.trim() || "Untitled"}
          </h2>
          {draft.content.trim() ? (
            <PostBody content={draft.content} />
          ) : (
            <p className="text-muted">Nothing to preview yet. Switch to Write and add some text.</p>
          )}
        </article>
      ) : (
        // Locked while saving: text typed then would not reach the server.
        <fieldset disabled={saving} className="min-w-0 pt-10 disabled:opacity-60">
          <GrowingTextarea
            ref={titleRef}
            sizing="min-h-12 text-4xl font-bold leading-tight tracking-tight sm:text-5xl sm:leading-tight"
            aria-label="Title"
            placeholder="Title"
            rows={1}
            maxLength={200}
            autoFocus={!draft.title}
            value={draft.title}
            onChange={(e) => update({ title: e.target.value.replace(/\n/g, " ") })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                contentRef.current?.focus();
              }
            }}
          />

          <div className="mt-4">
            <TagInput tags={draft.tags} onChange={(tags) => update({ tags })} />
          </div>

          <div className="mb-6 mt-6 border-y border-line py-1.5">
            <Toolbar area={contentRef} />
          </div>

          <GrowingTextarea
            ref={contentRef}
            sizing="min-h-[45vh] text-lg leading-8"
            aria-label="Post content"
            placeholder="Tell your story…"
            value={draft.content}
            onChange={(e) => update({ content: e.target.value })}
            onKeyDown={handleShortcut}
          />

          <p className="mt-6 border-t border-line pt-3 text-sm text-muted">
            {words} {words === 1 ? "word" : "words"}
            {words > 0 && ` · ${readingMinutes(draft.content)} min read`}
          </p>
        </fieldset>
      )}
    </main>
  );
}
