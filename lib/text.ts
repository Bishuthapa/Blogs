// [label](address), with one level of brackets allowed inside the address.
// Labels stop at the next bracket and lengths are limited, so hostile text
// such as thousands of "[" cannot make matching slow.
const LINK = /!?\[([^\[\]]{0,1000})\]\((?:[^()]|\([^()]{0,500}\)){0,2000}\)/g;

// Descriptions of pictures are not part of the text.
const IMAGE = new RegExp(LINK.source.replace("!?", "!"), "g");

/** Markdown to plain text, for card excerpts and word counts. */
export function toPlainText(markdown: string): string {
  return markdown
    .replace(/^[ \t]*(```|~~~).*$/gm, "")
    .replace(IMAGE, "")
    .replace(LINK, "$1")
    .replace(/^ {0,3}(#{1,6}[ \t]+|>[ \t]?|[-*+][ \t]+|\d{1,9}\.[ \t]+)/gm, "")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/(^|[^\w*])\*([^\s*](?:[^*\n]{0,1000}[^\s*])?)\*(?!\w)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(markdown: string): number {
  const text = toPlainText(markdown);
  return text ? text.split(" ").length : 0;
}

export function readingMinutes(markdown: string): number {
  return Math.max(1, Math.round(countWords(markdown) / 220));
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "Asia/Kathmandu" });
}
