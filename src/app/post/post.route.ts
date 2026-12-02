import { Router } from "express";
import container from "../../lib/di/container";
import { TOKENS } from "../../lib/di/tokens";
import { authGuard } from "../../lib/authentication/authGuard";
import { validate } from "../../lib/middleware/validation.middleware";
import { PostController } from "./controller/post.controller";
import { commentRouter } from "../comment/comment.route";
import {
  createPostSchema,
  updatePostSchema,
} from "./validation/post.validation";
import withCache from "../../lib/cache/withCache";

const postController = container.resolve<PostController>(TOKENS.PostController);

export const postRouter = Router();

postRouter.post(
  "/",
  authGuard,
  validate(createPostSchema),
  postController.createPost,
);

postRouter.get("/", authGuard, withCache(300), postController.getPosts);

postRouter.get("/:postId", authGuard, postController.getPostById);

postRouter.patch(
  "/:postId",
  authGuard,
  validate(updatePostSchema),
  postController.updatePost,
);

postRouter.delete("/:postId", authGuard, postController.deletePost);

// Comment routes
postRouter.use("/:postId/comments", commentRouter);
