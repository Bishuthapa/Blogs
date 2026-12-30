import { Upload } from "@/core/models/Upload.model";

// Vercel's free plan includes 2,000 uploads a month and 1 GB of storage. Going over blocks
// the whole store for 30 days, which would hide every picture on the site. Stop before that.
// Raise these after moving to a paid plan.
const MAX_PER_USER_PER_DAY = 30;
const MAX_PER_30_DAYS = 1_800;
const MAX_TOTAL_BYTES = 900 * 1024 * 1024;

const DAY = 24 * 60 * 60 * 1000;

/** Why this upload must wait, or null when there is room for it. */
export async function uploadLimitReached(userId: string, size: number): Promise<string | null> {
  const [today, month, [total]] = await Promise.all([
    Upload.countDocuments({ user: userId, createdAt: { $gte: new Date(Date.now() - DAY) } }),
    Upload.countDocuments({ createdAt: { $gte: new Date(Date.now() - 30 * DAY) } }),
    Upload.aggregate<{ bytes: number }>([{ $group: { _id: null, bytes: { $sum: "$size" } } }]),
  ]);

  if (today >= MAX_PER_USER_PER_DAY) {
    return `You can add ${MAX_PER_USER_PER_DAY} pictures a day. Try again tomorrow.`;
  }
  if (month >= MAX_PER_30_DAYS || (total?.bytes ?? 0) + size > MAX_TOTAL_BYTES) {
    return "The site has no room for more pictures right now.";
  }
  return null;
}
