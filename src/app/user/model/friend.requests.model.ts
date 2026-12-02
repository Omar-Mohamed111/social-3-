import { model, Schema } from "mongoose";
import { IFriendRequest } from "../interface/friend.request.interface";
import { Types } from "mongoose";

const schema = new Schema<IFriendRequest>(
  {
    senderId: { type: Types.ObjectId, ref: "User", required: true },
    receiverId: { type: Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: {
      createdAt: true,
    },
  },
);

export const FriendRequest = model<IFriendRequest>("FriendRequest", schema);
