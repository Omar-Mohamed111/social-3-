import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { Comment, IComment } from "../model/comment.model";

// Only these author fields are ever exposed alongside a comment.
const AUTHOR_FIELDS = "userName profilePicturePath";

// Mongoose casts these strings to ObjectIds at runtime; IComment uses
// mongoose's schema ObjectId type, hence the casts.
const asUserId = (id: string) => id as unknown as IComment["userId"];
const asPostId = (id: string) => id as unknown as IComment["postId"];

@injectable()
export class CommentRepository extends AbstractRepository<IComment> {
  constructor() {
    super(Comment);
  }

  async createComment(data: {
    content: string;
    userId: string;
    postId: string;
  }) {
    return this.create({
      content: data.content,
      userId: asUserId(data.userId),
      postId: asPostId(data.postId),
    });
  }

  // Returns null when the comment does not exist OR belongs to another post.
  async findByIdAndPost(commentId: string, postId: string) {
    return this.getOne({ _id: commentId, postId: asPostId(postId) });
  }

  async findByIdWithAuthor(commentId: string) {
    return Comment.findById(commentId)
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async findByPostPaginated(postId: string, skip: number, limit: number) {
    return Comment.find({ postId: asPostId(postId) })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async countByPost(postId: string) {
    return Comment.countDocuments({ postId: asPostId(postId) });
  }

  // The inherited update() only honours the _id of its filter, so ownership
  // and post membership are enforced here, atomically, in the query itself.
  async updateOwnedContent(
    commentId: string,
    postId: string,
    userId: string,
    content: string,
  ) {
    return Comment.findOneAndUpdate(
      {
        _id: commentId,
        postId: asPostId(postId),
        userId: asUserId(userId),
      },
      { $set: { content } },
      { new: true, runValidators: true },
    )
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async deleteOwnedComment(commentId: string, postId: string, userId: string) {
    return this.delete({
      _id: commentId,
      postId: asPostId(postId),
      userId: asUserId(userId),
    });
  }

  async deleteByPostId(postId: string) {
    // The inherited delete() is deleteOne, so use deleteMany for cleanup.
    return Comment.deleteMany({ postId: asPostId(postId) });
  }
}
