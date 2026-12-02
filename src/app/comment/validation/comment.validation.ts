import { z } from "zod";
import { withValidationTarget } from "../../../lib/middleware/validation.middleware";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

const contentSchema = z
  .string()
  .trim()
  .min(1, "Content is required")
  .max(500, "Content must be at most 500 characters");

  
export const createCommentSchema = z.strictObject({
  content: contentSchema,
});

export const updateCommentSchema = z.strictObject({
  content: contentSchema,
});

export const getCommentsQuerySchema = withValidationTarget(
  z.strictObject({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
  "query",
);

export const postCommentsParamSchema = withValidationTarget(
  z.strictObject({
    postId: objectIdSchema,
  }),
  "params",
);

export const commentParamSchema = withValidationTarget(
  z.strictObject({
    postId: objectIdSchema,
    commentId: objectIdSchema,
  }),
  "params",
);

export type CreateCommentDto = z.infer<typeof createCommentSchema>;
export type UpdateCommentDto = z.infer<typeof updateCommentSchema>;
export type GetCommentsQueryDto = z.infer<typeof getCommentsQuerySchema>;
export type PostCommentsParamDto = z.infer<typeof postCommentsParamSchema>;
export type CommentParamDto = z.infer<typeof commentParamSchema>;
