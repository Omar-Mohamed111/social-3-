import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IFriendList } from "../interface/friends.list";
import { FriendList } from "../model/friend.list.model";

export class FriendListRepository extends AbstractRepository<IFriendList> {
  constructor() {
    super(FriendList);
  }
}
