import type { Types } from "mongoose";
import { FriendRequestModel, type FriendRequestRecord } from "../../../externalResources/database/mongoose/schemas/friendRequest.schema";
import { AccessControlled } from "../../authorization/decorators/AccessControlled.function";
import { Protected } from "../../authorization/decorators/Protected";
import { FriendshipModel, type FriendshipRecord } from "../../../externalResources/database/mongoose/schemas/friendship.schema";
import type { TypeRelationship } from "../domain/relationships.types";
import { AppErrorConflict, AppErrorNotFound, AppErrorUnauthorized } from "../../../global/departingData/errorClasses";



export class RelationshipsRepository extends AccessControlled {



   @Protected
   async createFriendRequest(targetId: Types.ObjectId): Promise<TypeRelationship> {
      if (this.authorization.requireClientId().equals(targetId)) { throw new AppErrorConflict("Client can't send themselves a friend request"); }
      if (await this.findFriendship({ ownerId: this.authorization.requireClientId(), targetId })) { throw new AppErrorConflict("client and target are already friends"); }
      return await this.findFriendRequest(targetId, { injectOnNull: true });
   }



   @Protected
   async createFriendship(friendRequestId: Types.ObjectId): Promise<TypeRelationship> {
      const friendRequest = await FriendRequestModel.findOneAndDelete({ _id: friendRequestId, receiverId: this.authorization.requireClientId() }).lean();
      if(!friendRequest) { throw new AppErrorNotFound('friend request'); }
      return await this.findFriendship({ ownerId: this.authorization.requireClientId(), targetId: friendRequest.senderId }, { injectOnNull: true });
   }



   @Protected
   async deleteEverything() {
      await FriendRequestModel.deleteMany({ $or: [{ senderId: this.authorization.requireClientId() }, { receiverId: this.authorization.requireClientId() }] });
      await FriendshipModel.deleteMany({ friendIds: { $in: [ this.authorization.requireClientId() ]} })
   }



   @Protected
   async deleteFriendRequest(_id: Types.ObjectId) {
      const deleteResponse = await FriendRequestModel.deleteOne({ _id, $or: [{ senderId: this.authorization.requireClientId() }, { receiverId: this.authorization.requireClientId() }] });
      if (deleteResponse.deletedCount === 0) { throw new AppErrorNotFound(); }
   }



   @Protected
   async deleteFriendship(friendshipId: Types.ObjectId) {
      const deleteResponse = await FriendshipModel.deleteOne({ _id: friendshipId, friendIds: this.authorization.requireClientId() });
      if (deleteResponse.deletedCount === 0) { throw new AppErrorNotFound(); }
   }



   findFriendRequest(ownerId: Types.ObjectId, options: { injectOnNull: true }): Promise<TypeRelationship>;
   findFriendRequest(ownerId: Types.ObjectId, options?: { injectOnNull?: boolean }): Promise<TypeRelationship | null>;
   @Protected
   async findFriendRequest(ownerId: Types.ObjectId, options?: { injectOnNull?: boolean }): Promise<TypeRelationship | null> {
      const clientId = this.authorization.requireClientId();
      if (ownerId.equals(clientId)) {
         if (options?.injectOnNull) { throw new Error("Cannot create a friend request to yourself"); }
         else { return null; }
      }

      const friendRequestRecord = await FriendRequestModel.findOneAndUpdate(
         {
            $or: [
               { senderId: ownerId, receiverId: clientId },
               { senderId: clientId, receiverId: ownerId },
            ],
         },
         { $setOnInsert: { senderId: clientId, receiverId: ownerId, createdAt: new Date(), updatedAt: new Date() } },
         { upsert: !!options?.injectOnNull, new: true, timestamps: false },
      ).lean();

      if (friendRequestRecord === null) { return null; }

      return {
         _id: friendRequestRecord._id,
         ownerId,
         targetId: clientId,
         type: ownerId.equals(friendRequestRecord.senderId) ? "requestSent" : "requestReceived",
      };
   }



   findFriendship(parameters: { ownerId: Types.ObjectId, targetId: Types.ObjectId }, options: { injectOnNull: true }): Promise<TypeRelationship>;
   findFriendship(parameters: { ownerId: Types.ObjectId, targetId: Types.ObjectId }, options?: { injectOnNull?: boolean }): Promise<TypeRelationship | null>;
   async findFriendship(parameters: { ownerId: Types.ObjectId, targetId: Types.ObjectId }, options?: { injectOnNull?: boolean }): Promise<TypeRelationship | null> {
      const { ownerId, targetId } = parameters;
      if (ownerId.equals(targetId)) { return null; }

      const friendshipRecord = await FriendshipModel.findOneAndUpdate(
         { $or: [{ friendIds: [ownerId, targetId] }, { friendIds: [targetId, ownerId] }] },
         { $setOnInsert: { friendIds: [ownerId, targetId], createdAt: new Date(), updatedAt: new Date() } },
         { upsert: !!options?.injectOnNull, returnDocument: 'after', timestamps: false },
      ).lean();

      if (friendshipRecord) { return { _id: friendshipRecord._id, ownerId, targetId, type: 'friend' }; }
      else { return null; }
   }



   async findRelationship(parameters: { ownerId: Types.ObjectId, targetId?: Types.ObjectId, skipRequests?: boolean, skipFriendships?: boolean }): Promise<TypeRelationship | null> {
      const { ownerId, skipRequests = false, skipFriendships = false } = parameters;
      const targetId = parameters.targetId ?? this.authorization.clientId;
      if (!targetId) { throw new AppErrorUnauthorized(); }

      //? return early if owner and target are the same user
      if (ownerId.equals(targetId)) { return null; }

      if (!skipRequests && this.authorization.clientId?.equals(targetId)) {
         const friendRequest = await this.findFriendRequest(ownerId);
         if (friendRequest !== null) { return friendRequest; }
      }

      if (!skipFriendships) { return await this.findFriendship({ ownerId, targetId }); }

      return null;
   }



   @Protected
   async getFriendRequest(_id: Types.ObjectId): Promise<FriendRequestRecord> {
      const friendRequestRecord = await FriendRequestModel.findOne({ _id }).lean();
      if (!friendRequestRecord) { throw new AppErrorNotFound(); }
      else { return friendRequestRecord; }
   }



   async getFriendship(_id: Types.ObjectId): Promise<FriendshipRecord> {
      const friendshipRecord = await FriendshipModel.findOne({ _id }).lean();
      if (!friendshipRecord) { throw new AppErrorNotFound(`friendship`) }
      else { return friendshipRecord; }
   }



   async searchFriendship(userId: Types.ObjectId): Promise<FriendshipRecord[]> {
      return FriendshipModel.find({ 
         friendIds: { $in: [ userId ]}, 
      }).lean<FriendshipRecord[]>();
   }
}