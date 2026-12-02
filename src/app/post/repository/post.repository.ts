import { injectable } from "tsyringe";
import { Types } from "mongoose";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IPost, Post } from "../model/post.model";

// Only these author fields are exposed alongside a post.
const AUTHOR_FIELDS = "userName profilePicturePath";

@injectable()
export class PostRepository extends AbstractRepository<IPost> {
  constructor() {
    super(Post);
  }

  async createPost(data: {
    content: string;
    userId: string;
    allowComments?: boolean;
  }) {
    return this.create({
      ...data,
      userId: new Types.ObjectId(data.userId),
    });
  }

  async deleteOwnedPost(postId: string, userId: string) {
    return this.delete({
      _id: new Types.ObjectId(postId),
      userId: new Types.ObjectId(userId),
    });
  }

  async findByIdWithAuthor(postId: string) {
    return Post.findById(postId).populate("userId", AUTHOR_FIELDS).lean();
  }

  async findPaginated(skip: number, limit: number) {
    return Post.find()
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async countAll() {
    return Post.countDocuments();
  }

  async incrementCommentsCount(postId: string) {
    return Post.updateOne(
      { _id: postId },
      { $inc: { commentsCount: 1 } },
    );
  }

  async decrementCommentsCount(postId: string) {
    return Post.updateOne(
      {
        _id: postId,
        commentsCount: { $gt: 0 },
      },
      { $inc: { commentsCount: -1 } },
    );
  }
}
