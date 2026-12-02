import { model, Schema } from "mongoose";
import { Types } from "mongoose";
import { IFriendList } from "../interface/friends.list";

const schema = new Schema<IFriendList>(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    friendId: { type: Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: {
      createdAt: true,
    },
  },
);

export const FriendList = model<IFriendList>("FriendList", schema);
