const MAX_ENCODED_LENGTH = 120;

function slugify(title: string): string {
  const words = title
    .normalize("NFC")
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);

  // Measured after encoding, because one Nepali letter takes nine characters in a URL.
  let slug = "";
  for (const word of words) {
    const next = slug ? `${slug}-${word}` : word;
    if (encodeURIComponent(next).length > MAX_ENCODED_LENGTH) break;
    slug = next;
  }
  return slug;
}

/** Readable URL segment that ends in the post id, so it stays unique and survives title edits. */
export function postSlug(post: { id: string; title: string }): string {
  const slug = slugify(post.title);
  return slug ? `${slug}-${post.id}` : post.id;
}

export function postPath(post: { id: string; title: string }): string {
  return `/blog/${encodeURIComponent(postSlug(post))}`;
}

/** Accepts both `some-title-<id>` and the older bare `<id>` form. */
export function parsePostSlug(param: string): { id: string; slug: string } | null {
  let slug: string;
  try {
    slug = decodeURIComponent(param);
  } catch {
    return null;
  }
  const match = /(?:^|-)([a-f0-9]{24})$/.exec(slug);
  return match ? { id: match[1], slug } : null;
}
