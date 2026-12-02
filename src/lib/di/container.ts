import { container } from "tsyringe";
import { UserService } from "../../app/user/service/user.service";
import { UserController } from "../../app/user/controller/user.controller";
import { UserRepository } from "../../app/user/repository/user.repository";
import { PostService } from "../../app/post/service/post.service";
import { PostController } from "../../app/post/controller/post.controller";
import { PostRepository } from "../../app/post/repository/post.repository";
import { TOKENS } from "./tokens";
import { s3CloudProvider } from "../cloud/init";
import { cacheProvider } from "../cache/init";
import { firebaseProvider, nodemailerProvider } from "../notification/init";
import { AuthService } from "../../app/auth/service/auth.service";
import { AuthController } from "../../app/auth/controller/auth.controller";
import { AuthRepository } from "../../app/auth/repository/auth.repository";
import { CommentService } from "../../app/comment/service/comment.service";
import { CommentController } from "../../app/comment/controller/comment.controller";
import { CommentRepository } from "../../app/comment/repository/comment.repository";
import { AuthOtpService } from "../../app/auth/service/auth-otp.service";
import { FriendRequestRepository } from "../../app/user/repository/friend.requests.repository";
import { FriendListRepository } from "../../app/user/repository/friend.list.repository";
import { BlockListRepository } from "../../app/user/repository/block.list.repository";

// serviceS
container.registerSingleton(TOKENS.UserService, UserService);
container.registerSingleton(TOKENS.PostService, PostService);
container.registerSingleton(TOKENS.AuthService, AuthService);
container.registerSingleton(TOKENS.CommentService, CommentService);
container.registerSingleton(TOKENS.AuthOtpService, AuthOtpService);

// controllerS
container.registerSingleton(TOKENS.UserController, UserController);
container.registerSingleton(TOKENS.PostController, PostController);
container.registerSingleton(TOKENS.AuthController, AuthController);
container.registerSingleton(TOKENS.CommentController, CommentController);

// repositories
container.registerSingleton(TOKENS.UserRepository, UserRepository);
container.registerSingleton(TOKENS.PostRepository, PostRepository);
container.registerSingleton(TOKENS.AuthRepository, AuthRepository);
container.registerSingleton(TOKENS.CommentRepository, CommentRepository);
container.registerSingleton(TOKENS.FriendRequestRepository, FriendRequestRepository);
container.registerSingleton(TOKENS.FriendListRepository, FriendListRepository);
container.registerSingleton(TOKENS.BlockListRepository, BlockListRepository);

// utils
container.registerInstance(TOKENS.CacheProvider, cacheProvider);
container.registerInstance(TOKENS.CloudProvider, s3CloudProvider);
container.registerInstance(TOKENS.NodemailerProvider, nodemailerProvider);
container.registerInstance(TOKENS.FirebaseProvider, firebaseProvider);

export default container;
