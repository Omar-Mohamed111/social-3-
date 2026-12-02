import { model, Schema } from "mongoose";
import { Types } from "mongoose";
import { IBlockList } from "../interface/block.list.interface";

const schema = new Schema<IBlockList>(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    blockedUserId: { type: Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: {
      createdAt: true,
    },
  },
);

export const BlockList = model<IBlockList>("BlockList", schema);
