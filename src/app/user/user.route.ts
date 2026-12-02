import { authGuard } from "../../lib/authentication/authGuard";
import { multerUploadSingle } from "../../lib/media/multer";
import container from "../../lib/di/container";
const userController = container.resolve<UserController>(TOKENS.UserController);

import { Router } from "express";
import { TOKENS } from "../../lib/di/tokens";
import { UserController } from "./controller/user.controller";

export const userRouter = Router();

userRouter.post(
  "/upload-profile-picture",
  authGuard,
  multerUploadSingle("pp"),
  userController.uploadProfilePicture,
);

userRouter.post(
  "/get-presigned-url",
  authGuard,
  userController.generatePresignedUrl,
);

userRouter.delete(
  "/delete-profile-picture",
  authGuard,
  userController.deleteProfilePicture,
);

userRouter.post(
  "/create-friend-request",
  authGuard,
  userController.createFriendRequest,
);

userRouter.post(
  "/accept-friend-request/:requestId",
  authGuard,
  userController.acceptRequest,
);

userRouter.post(
  "/decline-friend-request/:requestId",
  authGuard,
  userController.declineRequest,
);

userRouter.post(
  "/block-user",
  authGuard,
  userController.blockUser,
);
