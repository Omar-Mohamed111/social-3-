import { inject, injectable } from "tsyringe";
import { AppError } from "../../../lib/error/AppError";
import { TOKENS } from "../../../lib/di/tokens";
import { PostRepository } from "../../post/repository/post.repository";
import { CommentRepository } from "../repository/comment.repository";
import {
  CreateCommentDto,
  GetCommentsQueryDto,
  UpdateCommentDto,
} from "../validation/comment.validation";

@injectable()
export class CommentService {
  constructor(
    @inject(TOKENS.CommentRepository)
    private readonly commentRepository: CommentRepository,
    @inject(TOKENS.PostRepository)
    private readonly postRepository: PostRepository,
  ) {}

  async createComment(postId: string, userId: string, data: CreateCommentDto) { 
    const post = await this.getPostOrThrow(postId);

    if (!post.allowComments) {
      throw new AppError("Comments are disabled for this post", 403);
    }

    const comment = await this.commentRepository.createComment({
      content: data.content,
      userId,
      postId,
    });
    const commentId = comment._id.toString();

    // Increment only after the comment exists. If the increment fails, or the
    // post was deleted in the meantime, remove the new comment again so no
    // orphan or uncounted comment is left behind.
    try {
      
      const result = await this.postRepository.incrementCommentsCount(postId);
      if (result.matchedCount === 0) {
        await this.commentRepository.deleteOwnedComment(
          commentId,
          postId,
          userId,
        );
        throw new AppError("Post not found", 404);
      }
    } catch (error) {
      if (!(error instanceof AppError)) {
        await this.commentRepository
          .deleteOwnedComment(commentId, postId, userId)
          .catch(() => undefined);
      }
      throw error;
    }

    const created = await this.commentRepository.findByIdWithAuthor(commentId);

    if (!created) {
      throw new AppError("Comment not found", 404);
    }

    return created;
  }

  async getComments(postId: string, { page, limit }: GetCommentsQueryDto) {
    await this.getPostOrThrow(postId);

    const skip = (page - 1) * limit;

    const [comments, totalComments] = await Promise.all([
      this.commentRepository.findByPostPaginated(postId, skip, limit),
      this.commentRepository.countByPost(postId),
    ]);

    const totalPages = Math.ceil(totalComments / limit);

    return {
      comments,
      pagination: {
        currentPage: page,
        limit,
        totalComments,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async updateComment(
    postId: string,
    commentId: string,
    userId: string,
    data: UpdateCommentDto,
  ) {
    await this.getOwnedCommentOrThrow(postId, commentId, userId, "update");

    const updated = await this.commentRepository.updateOwnedContent(
      commentId,
      postId,
      userId,
      data.content,
    );

    // The comment may have been deleted between the check and the update.
    if (!updated) {
      throw new AppError("Comment not found", 404);
    }

    return updated;
  }

  async deleteComment(postId: string, commentId: string, userId: string) {
    await this.getOwnedCommentOrThrow(postId, commentId, userId, "delete");

    const result = await this.commentRepository.deleteOwnedComment(
      commentId,
      postId,
      userId,
    );

    // Only the request that actually removed the document decrements, so a
    // concurrent double delete cannot decrement twice.
    if (result.deletedCount === 0) {
      throw new AppError("Comment not found", 404);
    }

    await this.postRepository.decrementCommentsCount(postId);
  }

  private async getPostOrThrow(postId: string) {
    const post = await this.postRepository.getOne({ _id: postId });

    if (!post) {
      throw new AppError("Post not found", 404);
    }

    return post;
  }

  // 404 if the post or comment is missing (or the comment belongs to another
  // post), 403 if the comment belongs to another user.
  private async getOwnedCommentOrThrow(
    postId: string,
    commentId: string,
    userId: string,
    action: "update" | "delete",
  ) {
    await this.getPostOrThrow(postId);

    const comment = await this.commentRepository.findByIdAndPost(
      commentId,
      postId,
    );

    if (!comment) {
      throw new AppError("Comment not found", 404);
    }

    if (comment.userId.toString() !== userId) {
      throw new AppError(`You are not allowed to ${action} this comment`, 403);
    }

    return comment;
  }
}
