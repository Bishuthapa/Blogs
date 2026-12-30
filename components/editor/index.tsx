"use client";

import dynamic from "next/dynamic";

// Browser only: the editor reads unsaved writing from localStorage on first render.
const PostEditor = dynamic(() => import("./PostEditor"), {
  ssr: false,
  loading: () => <p className="mx-auto max-w-3xl px-6 py-16 text-muted">Opening the editor…</p>,
});

export default PostEditor;
