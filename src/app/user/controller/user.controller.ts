import { NextFunction, Request, Response } from "express";
import { AppError } from "../../../lib/error/AppError";
import { UserService } from "../service/user.service";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { success } from "zod";

@injectable()
export class UserController {
  constructor(
    @inject(TOKENS.UserService) private readonly userService: UserService,
  ) {}

  uploadProfilePicture = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      if (!req.file) {
        return res.json({
          message: "No profile picture uploaded",
          success: true,
        });
      }

      await this.userService.uploadProfilePicture(req.file, req.user.userId);

      res.json({
        message: "Profile picture uploaded successfully",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  generatePresignedUrl = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { fileName, contentType } = req.body;

      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }

      const data = await this.userService.generatePresignUrl(
        { mimetype: contentType, originalname: fileName },
        req.user.userId,
      );

      res.json({
        message: "OK",
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteProfilePicture = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Unauthorized", 401);
      }
      await this.userService.deleteProfilePicture(req.user?.userId);
      res.json({
        message: "profile picture deleted successfully",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  createFriendRequest = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { receiverId } = req.body;
      const userId = req.user?.userId;

      await this.userService.createFriendRequest(userId as string, receiverId);
      res.json({
        message: "friend request send",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  acceptRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { requestId } = req.params;
      const userId = req.user?.userId;
      await this.userService.acceptRequest(
        userId as string,
        requestId as string,
      );

      res.json({ message: "friend request accepted", success: true });
    } catch (error) {
      next(error);
    }
  };

  declineRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { requestId } = req.params;
      const userId = req.user?.userId;
      await this.userService.declineRequest(
        userId as string,
        requestId as string,
      );

      res.json({ message: "friend request declined", success: true });
    } catch (error) {
      next(error);
    }
  };

  blockUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { blockedUserId } = req.body;
      const userId = req.user?.userId;
      await this.userService.blockUser(
        userId as string,
        blockedUserId as string,
      );

      res.json({ message: "User blocked successfully ", success: true });
    } catch (error) {
      next(error);
    }
  };
}
