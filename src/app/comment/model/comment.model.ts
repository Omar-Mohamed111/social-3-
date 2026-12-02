import mongoose, { ObjectId, Schema } from "mongoose";

export interface IComment {
  content: string;
  userId: ObjectId;
  postId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 500,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
  },
  { timestamps: true },
);

// Serves "comments of a post, newest first" (filter + sort + pagination).
commentSchema.index({ postId: 1, createdAt: -1, _id: -1 });

export const Comment = mongoose.model<IComment>("Comment", commentSchema);
