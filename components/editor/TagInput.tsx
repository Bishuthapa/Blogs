"use client";

import { useState } from "react";
import { X } from "lucide-react";

const MAX_TAGS = 5;

type Props = { tags: string[]; onChange: (tags: string[]) => void };

export default function TagInput({ tags, onChange }: Props) {
  const [text, setText] = useState("");

  const add = (value: string) => {
    const next = [...tags];
    for (const part of value.split(",")) {
      const tag = part.trim().replace(/^#/, "");
      const exists = next.some((t) => t.toLowerCase() === tag.toLowerCase());
      if (tag && !exists && next.length < MAX_TAGS) next.push(tag);
    }
    if (next.length !== tags.length) onChange(next);
    setText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter") {
      e.preventDefault();
      add(text);
    } else if (e.key === "Backspace" && !text && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {tags.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-full border border-line py-1 pl-3 pr-1 text-sm">
          {tag}
          <button
            type="button"
            aria-label={`Remove tag ${tag}`}
            onClick={() => onChange(tags.filter((t) => t !== tag))}
            className="rounded-full p-1 text-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}
      {tags.length < MAX_TAGS && (
        <input
          aria-label="Add a tag"
          value={text}
          maxLength={100}
          placeholder={tags.length ? "Add another" : `Add up to ${MAX_TAGS} tags`}
          onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={handleKeyDown}
          onBlur={() => add(text)}
          className="min-w-32 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted"
        />
      )}
    </div>
  );
}
