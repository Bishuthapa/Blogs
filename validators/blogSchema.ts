import { z } from "zod";

const title = z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title cannot exceed 200 characters");
const content = z
    .string()
    .trim()
    .min(1, "Content is required")
    .max(100_000, "Content cannot exceed 100,000 characters");
const tags = z.array(z.string());

export const CreateBlogSchema = z.object({
    title,
    content,
    tags: tags.default([]),
    published: z.boolean().default(true),
});

// Only these fields can be edited. Unknown keys such as `author` are dropped.
export const UpdateBlogSchema = z.object({
    title: title.optional(),
    content: content.optional(),
    tags: tags.optional(),
    published: z.boolean().optional(),
});
