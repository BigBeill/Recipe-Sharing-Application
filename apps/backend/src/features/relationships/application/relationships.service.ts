import type { Types } from "mongoose";
import type { RelationshipsRepository } from "../infrastructure/relationships.repository";
import type { TypeRelationship } from "../domain/relationships.types";
import { AccessControlled } from "../../authorization/decorators/ProtectedRepositoryDatabaseFunctions";
import type { AuthorizationService, ReauthenticationProof } from "../../authorization/authorization.service";
import { Reauthenticate } from "../../authorization/decorators/Reauthenticate";



interface DefinedRelationshipParams {
   ownerId: Types.ObjectId;
   targetId?: Types.ObjectId;
}



export class RelationshipsService extends AccessControlled {
   private readonly repository;



   constructor ({ authorizationService, relationshipsRepository } : {
      authorizationService: AuthorizationService,
      relationshipsRepository: RelationshipsRepository,
   }) {
      super({ authorizationService });
      this.repository = relationshipsRepository;
   }



   @Reauthenticate
   async deleteEverything(_reauthenticationProof: ReauthenticationProof) {
      await this.repository.deleteEverything();
   }



   async deleteFriendship(friendshipId: Types.ObjectId): Promise<void> {
      await this.repository.deleteFriendship(friendshipId);
   }



   async findRelationship(params: DefinedRelationshipParams): Promise<TypeRelationship | null> {
      const { ownerId, targetId } = params;
      return await this.repository.findRelationship({ targetId, ownerId });
   }



   async getFriendIdList(userId: Types.ObjectId) {
      const friendshipList = await this.repository.searchFriendship(userId);
      
      // filter out the userId from each friendship and return an array of Ids
      return friendshipList.flatMap((friendship) => { return friendship.friendIds.filter((id) => !id.equals(userId)) });
   }



   async sendFriendRequest(targetUserId: Types.ObjectId): Promise<TypeRelationship> {
      return await this.repository.createFriendRequest(targetUserId);
   }



   async processFriendRequest(relationshipId: Types.ObjectId, approve: boolean): Promise<TypeRelationship | null> {

      if (approve) { return await this.repository.createFriendship(relationshipId); }
      else { 
         await this.repository.deleteFriendRequest(relationshipId);
         return null;
      }
   }
}