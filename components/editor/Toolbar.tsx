"use client";

import { useRef } from "react";
import { Bold, Code, Heading2, ImagePlus, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";

type Area = React.RefObject<HTMLTextAreaElement | null>;

/** Replace a range the way typing would, so Ctrl+Z still works. */
function replaceRange(area: HTMLTextAreaElement, start: number, end: number, text: string) {
  area.focus();
  area.setSelectionRange(start, end);
  if (!document.execCommand("insertText", false, text)) {
    area.setRangeText(text, start, end, "end");
    area.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

/** Insert text without moving the author's cursor or view away from what they are typing. */
export function insertQuietly(area: HTMLTextAreaElement, position: number, text: string) {
  const { selectionStart, selectionEnd } = area;
  const { scrollX, scrollY } = window;
  const moved = (cursor: number) => (cursor >= position ? cursor + text.length : cursor);
  replaceRange(area, position, position, text);
  area.setSelectionRange(moved(selectionStart), moved(selectionEnd));
  window.scrollTo(scrollX, scrollY);
}

function wrap(area: HTMLTextAreaElement, before: string, after: string, placeholder: string) {
  const { selectionStart: start, selectionEnd: end, value } = area;
  const text = value.slice(start, end) || placeholder;
  replaceRange(area, start, end, before + text + after);
  area.setSelectionRange(start + before.length, start + before.length + text.length);
}

function link(area: HTMLTextAreaElement) {
  const { selectionStart: start, selectionEnd: end, value } = area;
  const text = value.slice(start, end) || "link text";
  replaceRange(area, start, end, `[${text}](https://)`);
  const urlEnd = start + text.length + 3 + "https://".length;
  area.setSelectionRange(urlEnd, urlEnd);
}

function prefixLines(area: HTMLTextAreaElement, prefix: (index: number) => string) {
  const { selectionStart, selectionEnd, value } = area;
  const start = selectionStart === 0 ? 0 : value.lastIndexOf("\n", selectionStart - 1) + 1;
  // A selection that ends right after a line break does not include the next line.
  const lastSelected = selectionEnd > selectionStart ? selectionEnd - 1 : selectionEnd;
  const nextBreak = value.indexOf("\n", lastSelected);
  const end = nextBreak === -1 ? value.length : nextBreak;
  const lines = value.slice(start, end).split("\n");
  replaceRange(area, start, end, lines.map((line, i) => prefix(i) + line).join("\n"));
}

const ACTIONS = [
  { label: "Heading", icon: Heading2, run: (a: HTMLTextAreaElement) => prefixLines(a, () => "## ") },
  { label: "Bold", key: "b", icon: Bold, run: (a: HTMLTextAreaElement) => wrap(a, "**", "**", "bold text") },
  { label: "Italic", key: "i", icon: Italic, run: (a: HTMLTextAreaElement) => wrap(a, "*", "*", "italic text") },
  { label: "Link", key: "k", icon: Link2, run: link },
  { label: "Quote", icon: Quote, run: (a: HTMLTextAreaElement) => prefixLines(a, () => "> ") },
  { label: "Bulleted list", icon: List, run: (a: HTMLTextAreaElement) => prefixLines(a, () => "- ") },
  { label: "Numbered list", icon: ListOrdered, run: (a: HTMLTextAreaElement) => prefixLines(a, (i) => `${i + 1}. `) },
  { label: "Code", icon: Code, run: (a: HTMLTextAreaElement) => wrap(a, "`", "`", "code") },
];

export function handleShortcut(e: React.KeyboardEvent<HTMLTextAreaElement>) {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  const action = ACTIONS.find((a) => a.key === e.key.toLowerCase());
  if (!action) return;
  e.preventDefault();
  action.run(e.currentTarget);
}

const BUTTON = "rounded-md p-2 text-muted hover:bg-foreground/5 hover:text-foreground";

type Props = { area: Area; onPictures: (files: File[]) => void };

export default function Toolbar({ area, onPictures }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <div role="group" aria-label="Formatting" className="flex flex-wrap gap-1">
      {ACTIONS.map(({ label, key, icon: Icon, run }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          title={key ? `${label} (Ctrl+${key.toUpperCase()})` : label}
          // Keep the text selection when the button is pressed.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => area.current && run(area.current)}
          className={BUTTON}
        >
          <Icon className="h-4.5 w-4.5" />
        </button>
      ))}
      <button
        type="button"
        aria-label="Add pictures"
        title="Add pictures (you can also paste or drop them)"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => fileInput.current?.click()}
        className={BUTTON}
      >
        <ImagePlus className="h-4.5 w-4.5" />
      </button>
      <input
        ref={fileInput}
        type="file"
        hidden
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(e) => {
          onPictures(Array.from(e.target.files ?? []));
          // Allows choosing the same file again.
          e.target.value = "";
        }}
      />
    </div>
  );
}
