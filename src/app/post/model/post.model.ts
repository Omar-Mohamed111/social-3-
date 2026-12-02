import mongoose, { Schema, Types } from "mongoose";

export interface IPost {
  content: string;
  userId: Types.ObjectId;
  commentsCount: number;
  reactionsCounts: number;
  allowComments: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 200,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    reactionsCounts: {
      type: Number,
      default: 0,
      min: 0,
    },

    allowComments: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Post = mongoose.model<IPost>("Post", postSchema);
