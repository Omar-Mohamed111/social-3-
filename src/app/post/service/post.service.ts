import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { AppError } from "../../../lib/error/AppError";
import { TOKENS } from "../../../lib/di/tokens";
import { PostRepository } from "../repository/post.repository";
import {
  CreatePostDto,
  GetPostsQueryDto,
  UpdatePostDto,
} from "../validation/post.validation";

@injectable()
export class PostService {
  constructor(
    @inject(TOKENS.PostRepository)
    private readonly postRepository: PostRepository,
  ) {}

  async createPost(userId: string, data: CreatePostDto) {
    return this.postRepository.createPost({ ...data, userId });
  }

  async getPosts(query: GetPostsQueryDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      throw new AppError("Invalid pagination parameters", 400);
    }

    const skip = (page - 1) * limit;

    const [posts, totalPosts] = await Promise.all([
      this.postRepository.findPaginated(skip, limit),
      this.postRepository.countAll(),
    ]);

    const totalPages = Math.ceil(totalPosts / limit);

    return {
      posts,
      pagination: {
        currentPage: page,
        limit,
        totalPosts,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async getPostById(postId: string) {
    this.validatePostId(postId);

    const post = await this.postRepository.findByIdWithAuthor(postId);

    if (!post) {
      throw new AppError("Post not found", 404);
    }

    return post;
  }

  async updatePost(postId: string, userId: string, data: UpdatePostDto) {
    this.validatePostId(postId);

    const post = await this.getOwnedPostOrThrow(postId, userId, "update");

    const updatedPost = await this.postRepository.update(
      { _id: post._id },
      { $set: data },
      { runValidators: true },
    );

    if (!updatedPost) {
      throw new AppError("Post not found", 404);
    }

    return updatedPost;
  }

  async deletePost(postId: string, userId: string) {
    this.validatePostId(postId);

    await this.getOwnedPostOrThrow(postId, userId, "delete");

    const result = await this.postRepository.deleteOwnedPost(postId, userId);

    if (result.deletedCount === 0) {
      throw new AppError("Post not found", 404);
    }
  }

  private validatePostId(postId: string) {
    if (!Types.ObjectId.isValid(postId)) {
      throw new AppError("Invalid post ID", 400);
    }
  }

  private async getOwnedPostOrThrow(
    postId: string,
    userId: string,
    action: "update" | "delete",
  ) {
    const post = await this.postRepository.getOne({ _id: postId });

    if (!post) {
      throw new AppError("Post not found", 404);
    }

    if (post.userId.toString() !== userId) {
      throw new AppError(`You are not allowed to ${action} this post`, 403);
    }

    return post;
  }
}
