import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IFriendRequest } from "../interface/friend.request.interface";
import { FriendRequest } from "../model/friend.requests.model";

export class FriendRequestRepository extends AbstractRepository<IFriendRequest> {
    constructor(){
        super(FriendRequest)
    }
}