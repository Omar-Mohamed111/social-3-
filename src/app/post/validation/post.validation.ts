import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const contentSchema = z
  .string()
  .trim()
  .min(1, "Content is required")
  .max(200, "Content must be at most 200 characters");

export const createPostSchema = z.strictObject({
  content: contentSchema,
  allowComments: z.boolean().optional(),
});

export const updatePostSchema = z
  .strictObject({
    content: contentSchema.optional(),
    allowComments: z.boolean().optional(),
  })
  .refine(
    (data) => data.content !== undefined || data.allowComments !== undefined,
    { message: "At least one field (content or allowComments) is required" },
  );

export const getPostsQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const postIdParamSchema = z.strictObject({
  postId: objectIdSchema,
});

export type CreatePostDto = z.infer<typeof createPostSchema>;
export type UpdatePostDto = z.infer<typeof updatePostSchema>;
export type GetPostsQueryDto = z.infer<typeof getPostsQuerySchema>;
