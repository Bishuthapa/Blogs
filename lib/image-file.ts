/** Rules for uploaded pictures, shared by the editor and the server. */

export type ImageType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

export const IMAGE_EXTENSIONS: Record<ImageType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** Vercel refuses requests above 4.5 MB, so stay below that. */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/**
 * The real type, read from the first bytes. File names and declared types can lie.
 * SVG is left out on purpose: it can contain scripts.
 */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  const head = String.fromCharCode(...bytes.subarray(0, 12));
  if (head.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (head.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (head.startsWith("GIF87a") || head.startsWith("GIF89a")) return "image/gif";
  if (head.startsWith("RIFF") && head.slice(8) === "WEBP") return "image/webp";
  return null;
}
