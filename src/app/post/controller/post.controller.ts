import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { AppError } from "../../../lib/error/AppError";
import { TOKENS } from "../../../lib/di/tokens";
import { PostService } from "../service/post.service";
import {
  CreatePostDto,
  GetPostsQueryDto,
  UpdatePostDto,
} from "../validation/post.validation";

@injectable()
export class PostController {
  constructor(
    @inject(TOKENS.PostService) private readonly postService: PostService,
  ) {}

  createPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      const post = await this.postService.createPost(
        req.user.userId,
        req.body as CreatePostDto,
      );

      res.status(201).json({
        message: "Post created successfully",
        success: true,
        data: post,
      });
    } catch (error) {
      next(error);
    }
  };

  getPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      // req.query was replaced with the parsed result by the validate middleware.
      const data = await this.postService.getPosts(
        req.query as unknown as GetPostsQueryDto,
      );

      res.status(200).json({
        message: "OK",
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  };

  getPostById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      const post = await this.postService.getPostById(
        req.params.postId as string,
      );

      res.status(200).json({
        message: "OK",
        success: true,
        data: post,
      });
    } catch (error) {
      next(error);
    }
  };

  updatePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      const post = await this.postService.updatePost(
        req.params.postId as string,
        req.user.userId,
        req.body as UpdatePostDto,
      );

      res.status(200).json({
        message: "Post updated successfully",
        success: true,
        data: post,
      });
    } catch (error) {
      next(error);
    }
  };

  deletePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      await this.postService.deletePost(
        req.params.postId as string,
        req.user.userId,
      );

      res.status(200).json({
        message: "Post deleted successfully",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };
}
