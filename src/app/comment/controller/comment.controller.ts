import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { AppError } from "../../../lib/error/AppError";
import { TOKENS } from "../../../lib/di/tokens";
import { CommentService } from "../service/comment.service";
import {
  CreateCommentDto,
  GetCommentsQueryDto,
  UpdateCommentDto,
} from "../validation/comment.validation";

@injectable()
export class CommentController {
  constructor(
    @inject(TOKENS.CommentService)
    private readonly commentService: CommentService,
  ) {}

  createComment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      const comment = await this.commentService.createComment(
        req.params.postId as string,
        req.user.userId,
        req.body as CreateCommentDto,
      );

      res.status(201).json({
        message: "Comment created successfully",
        success: true,
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  };

  getComments = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      // req.query was replaced with the parsed result by the validate middleware.
      const data = await this.commentService.getComments(
        req.params.postId as string,
        res.locals.validated.query as GetCommentsQueryDto,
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

  updateComment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      const comment = await this.commentService.updateComment(
        req.params.postId as string,
        req.params.commentId as string,
        req.user.userId,
        req.body as UpdateCommentDto,
      );

      res.status(200).json({
        message: "Comment updated successfully",
        success: true,
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteComment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      await this.commentService.deleteComment(
        req.params.postId as string,
        req.params.commentId as string,
        req.user.userId,
      );

      res.status(200).json({
        message: "Comment deleted successfully",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };
}
