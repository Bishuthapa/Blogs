import axios from "axios";
import { detectImageType, MAX_IMAGE_BYTES } from "@/lib/image-file";

// Twice the width of the text column, for sharp screens. Tall screenshots stay readable.
const MAX_WIDTH = 1600;
const MAX_HEIGHT = 6000;
const QUALITY = 0.82;

/** An error whose message is meant for the author. */
class UploadError extends Error {}

const isAnimatedWebp = (bytes: Uint8Array) =>
  String.fromCharCode(...bytes.subarray(12, 16)) === "VP8X" && (bytes[20] & 2) !== 0;

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));

/**
 * Makes photos small enough to load fast on phones. Drawing the picture again also
 * drops hidden details such as the place where a photo was taken.
 */
async function shrink(file: File): Promise<Blob> {
  const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  const type = detectImageType(head);
  if (!type) throw new UploadError("Only JPEG, PNG, WebP and GIF pictures can be added.");
  // Drawing would keep only the first frame.
  if (type === "image/gif" || (type === "image/webp" && isAnimatedWebp(head))) return file;

  const image = await createImageBitmap(file).catch(() => {
    throw new UploadError("This picture is damaged and cannot be opened.");
  });
  const scale = Math.min(1, MAX_WIDTH / image.width, MAX_HEIGHT / image.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  let result = await encode(canvas, "image/webp");
  // Safari cannot write WebP and returns a PNG instead, which is far too big for photos.
  if (result?.type !== "image/webp" && type === "image/jpeg") result = await encode(canvas, "image/jpeg");
  if (!result) throw new UploadError("This picture is too big for your browser to open.");

  const originalIsBetter = type !== "image/jpeg" && scale === 1 && file.size <= result.size;
  return originalIsBetter ? file : result;
}

/** Stores a picture and returns its address. */
export async function uploadImage(file: File, signal: AbortSignal, onProgress: (percent: number) => void) {
  const body = await shrink(file);
  if (body.size > MAX_IMAGE_BYTES) throw new UploadError("This picture is larger than 4 MB. Choose a smaller one.");

  const res = await axios.post<{ url: string }>("/api/images", body, {
    signal,
    headers: { "Content-Type": "application/octet-stream" },
    onUploadProgress: ({ progress }) => onProgress(Math.round((progress ?? 0) * 100)),
  });
  return res.data.url;
}

export function describeUploadError(error: unknown): string {
  if (error instanceof UploadError) return error.message;
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return "Your login expired. Log in again in another tab, then add the picture again.";
    }
    const message = error.response?.data?.error;
    if (typeof message === "string") return message;
    if (!error.response) return "Check your connection and try again.";
  }
  return "Something went wrong. Try again.";
}

/** Text for people who cannot see the picture. Camera names such as IMG_1234 say nothing. */
export function altFromName(name: string): string {
  const words = name
    .replace(/\.[^.]*$/, "")
    // Also removes characters with a meaning in Markdown.
    .replace(/[^\p{L}\p{M}\p{N}.,']+/gu, " ")
    .trim()
    .slice(0, 100);
  return /^(image|img|dsc|dscn|pxl|photo|picture|screenshot|whatsapp)\b/i.test(words) ? "" : words;
}
