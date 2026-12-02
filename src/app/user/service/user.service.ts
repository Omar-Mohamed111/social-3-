import { inject, injectable } from "tsyringe";
import { AppError } from "../../../lib/error/AppError";
import { ICloudeProvider } from "../../../pkg/cloud/cloud.interface";
import { UserRepository } from "../repository/user.repository";
import fs from "node:fs";
import { TOKENS } from "../../../lib/di/tokens";
import { FriendRequestRepository } from "../repository/friend.requests.repository";
import { FriendListRepository } from "../repository/friend.list.repository";
import { BlockListRepository } from "../repository/block.list.repository";
import { ICacheProvider } from "../../../pkg/cache/cache.interface";

@injectable()
export class UserService {
  constructor(
    @inject(TOKENS.UserRepository)
    private readonly userRepository: UserRepository,
    @inject(TOKENS.CloudProvider)
    private readonly cloudProvider: ICloudeProvider,
    @inject(TOKENS.FriendRequestRepository)
    private readonly friendRequestRepository: FriendRequestRepository,
    @inject(TOKENS.FriendListRepository)
    private readonly friendListRepository: FriendListRepository,
    @inject(TOKENS.BlockListRepository)
    private readonly blockListRepository: BlockListRepository,
    @inject(TOKENS.CacheProvider)
    private readonly cacheProvider: ICacheProvider,
  ) {}

  // // old way
  uploadProfilePicture = async (file: Express.Multer.File, userId: string) => {
    // file >> from postman
    file.buffer = fs.readFileSync(file.path);
    const key = await this.cloudProvider.uploadFile(file, `users/${userId}`); // path >> `users/${userId}`
    await this.userRepository.update(
      { _id: userId },
      { profilePicturePath: key },
    );
  };

  // // new way
  generatePresignUrl = async (
    file: Partial<Express.Multer.File>,
    userId: string,
  ) => {
    return await this.cloudProvider.generatePresignedUrl(
      file,
      `users/${userId}`,
    );
  };

  deleteProfilePicture = async (userId: string) => {
    const user = await this.userRepository.getOne({ _id: userId });
    if (!user?.profilePicturePath) {
      throw new AppError("profile picture not found", 404);
    }
    await this.cloudProvider.deleteFile(user.profilePicturePath);
    await this.userRepository.update(
      { _id: userId },
      { $unset: { profilePicturePath: 1 } },
    );
  };

  // ====================

  createFriendRequest = async (userId: string, receiverId: string) => {
    // if user send a friend request to yourself
    if (userId === receiverId) {
      throw new AppError("You cannot send a friend request to yourself", 400);
    }
    // 1- check if already friends>> 1M:2M
    const key = `friends:${userId}`;
    const isFriend = await this.cacheProvider.sIsMember(key, receiverId);
    if (isFriend) throw new AppError("Already friend", 400);

    // 2- check block user >> 1000,2000
    const isBlocked = await this.blockListRepository.getOne({
      $or: [
        { userId: userId, blockedUserId: receiverId },
        { userId: receiverId, blockedUserId: userId },
      ],
    });

    if (isBlocked) throw new AppError("user is blocked", 403);

    // 3- check if already send friend request >> 20K:30k
    const requestExist = await this.friendRequestRepository.getOne({
      $or: [
        { senderId: userId, receiverId: receiverId },
        { senderId: receiverId, receiverId: userId },
      ],
    });

    if (requestExist) throw new AppError("friend request already sent", 400);

    await this.friendRequestRepository.create({
      senderId: userId,
      receiverId: receiverId,
    });
  };

  async acceptRequest(userId: string, requestId: string) {
    // get request data from DB
    const friendRequest = await this.friendRequestRepository.getOne({
      _id: requestId,
    });
    if (!friendRequest) throw new AppError("Friend not found", 404);

    // check receiverId
    if (friendRequest.receiverId.toString() !== userId)
      throw new AppError("Not allowed accept this request", 403);

    // delete request from friend request in DB
    await this.friendRequestRepository.delete({ _id: requestId });
    // add friend to friend List
    await this.friendListRepository.create({
      userId: userId,
      friendId: friendRequest.senderId,
    });
    // update user friend in cache [invalidation]
    const key1 = `friends:${userId}`;
    const key2 = `friends:${friendRequest.senderId.toString()}`;
    await this.cacheProvider.sAdd(key1, friendRequest.senderId.toString());
    await this.cacheProvider.sAdd(key2, userId);
  }

  async declineRequest(userId: string, requestId: string) {
    // get request data from DB
    const friendRequest = await this.friendRequestRepository.getOne({
      _id: requestId,
    });
    if (!friendRequest) throw new AppError("Friend not found", 404);

    // check receiverId
    if (friendRequest.receiverId.toString() !== userId)
      throw new AppError("Not allowed decline this request", 403);

    // delete request from friend request in DB
    await this.friendRequestRepository.delete({ _id: requestId });
  }

  async blockUser(userId: string, blockedUserId: string) {
    // add to blockList
    await this.blockListRepository.create({
      userId: userId,
      blockedUserId: blockedUserId,
    });
    // remove from FirendList
    await this.friendListRepository.delete({
      $or: [
        { userId: userId, friendId: blockedUserId },
        { userId: blockedUserId, friendId: blockedUserId },
      ],
    });
    // remove from cache
    const key1 = `friends${userId}`;
    const key2 = `friends${blockedUserId}`;
    await this.cacheProvider.sRem(key1, blockedUserId);
    await this.cacheProvider.sRem(key2, userId);
  }
}
