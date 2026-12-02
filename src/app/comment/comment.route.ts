import { Router } from "express";
import container from "../../lib/di/container";
import { TOKENS } from "../../lib/di/tokens";
import { authGuard } from "../../lib/authentication/authGuard";
import { validate } from "../../lib/middleware/validation.middleware";
import { CommentController } from "./controller/comment.controller";
import {
  commentParamSchema,
  createCommentSchema,
  getCommentsQuerySchema,
  postCommentsParamSchema,
  updateCommentSchema,
} from "./validation/comment.validation";

const commentController = container.resolve<CommentController>(
  TOKENS.CommentController,
);

export const commentRouter = Router();

commentRouter.post(
  "/:postId",
  authGuard,
  validate(postCommentsParamSchema),
  validate(createCommentSchema),
  commentController.createComment,
);

commentRouter.get(
  "/:postId",
  authGuard,
  validate(postCommentsParamSchema),
  validate(getCommentsQuerySchema),
  commentController.getComments,
);

commentRouter.patch(
  "/:postId/:commentId",
  authGuard,
  validate(commentParamSchema),
  validate(updateCommentSchema),
  commentController.updateComment,
);

commentRouter.delete(
  "/:postId/:commentId",
  authGuard,
  validate(commentParamSchema),
  commentController.deleteComment,
);
