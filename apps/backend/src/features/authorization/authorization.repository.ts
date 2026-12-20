import { FriendshipModel, type FriendshipRecord } from "../relationships/domain/friendship.schema";

export class AuthorizationRepository {

   async searchFriendship(clientId: string): Promise<FriendshipRecord[]> {
      return FriendshipModel.find({ 
         friendIds: { $in: [ clientId ]}, 
      }).lean<FriendshipRecord[]>();
   }

}