import type { Types } from "mongoose";
import { escapeRegex } from "../../../common/utils/filter";
import { ModelDeadUser, UserModel, type UserRecord } from "../../../externalResources/database/mongoose/schemas/user.schema";
import type { TypeUserDraft } from "../domain/users.types";
import type { TypePaginatedList } from "../../../common/domain/types.common";
import { Protected } from "../../authorization/decorators/Protected";
import { AccessControlled } from "../../authorization/decorators/AccessControlled.function";
import { AppErrorNotFound } from "../../../global/departingData/errorClasses";
import { FriendRequestModel } from "../../../externalResources/database/mongoose/schemas/friendRequest.schema";
import { FriendshipModel } from "../../../externalResources/database/mongoose/schemas/friendship.schema";
import { ModelImageReference } from "../../../externalResources/database/mongoose/schemas/imageReference.schema";
import type { BucketRepository } from "../../images/infrastructure/bucket.repository";
import type { AuthorizationService } from "../../authorization/authorization.service";
import { ModelRecipe } from "../../../externalResources/database/mongoose/schemas/recipe.schema";

interface SearchUserParams {
   _id?: Types.ObjectId,
   name?: string,
   email?: string
   skip?: number,
   limit?: number,
   searchExact?: boolean,
}

interface UpdateUserParams {
   name?: string,
   email?: string,
   bio?: string,
   imageReferenceId?: Types.ObjectId,
}

export class UsersRepository extends AccessControlled {
   private readonly bucket: BucketRepository;
   
   constructor({
      authorizationService,
      bucketRepository,
   } : {
      authorizationService: AuthorizationService,
      bucketRepository: BucketRepository,
   }) {
      super({ authorizationService });
      this.bucket = bucketRepository;
   }



   async checkConflicts(potentialConflicts: { name?: string, email?: string }): Promise<string | null> {
      const userWithConflict = await UserModel.findOne(
         potentialConflicts,
         { name: 1, email: 1 }
      )
      .select('+email')
      .lean();

      if(!userWithConflict) { return null; }
      switch (true) {
         case userWithConflict.email === potentialConflicts.email:
            return 'email';
         case userWithConflict.name === potentialConflicts.name:
            return 'name';
         default:
            return null;
  }
   }



   async create(userDraft: TypeUserDraft): Promise<UserRecord> {
      const user = await UserModel.create(userDraft);
      const { passwordHash: _, email: __, __v, ...record } = user.toObject();
      return record;
   }



   @Protected
   async delete(): Promise<void> {
      const deleteResponse = await UserModel.deleteOne({ _id: this.authorization.requireClientId() });
      if (deleteResponse.deletedCount === 0) { throw new AppErrorNotFound(); }
      await ModelDeadUser.create({ _id: this.authorization.requireClientId() });
   }



   async getUser(userId: Types.ObjectId): Promise<UserRecord> {
      return UserModel.findOne(
         { _id: userId }
      )
      .lean<UserRecord>()
      .orFail(() => { throw new AppErrorNotFound('user') });
   }



   @Protected
   async getUserWithEmail(): Promise<UserRecord> {
      return UserModel.findOne(
         { _id: this.authorization.requireClientId() }
      )
      .lean<UserRecord>()
      .orFail(() => { throw new AppErrorNotFound('user') });
   }



   async graveyardCleanup(TTL: number) {
      const deadUserList = await ModelDeadUser.find({ createdAt: { $lt: new Date(Date.now() - TTL) } });

      for (const deadUser of deadUserList) {
         try {
            await ModelRecipe.deleteMany({ ownerId: deadUser._id });
            await ModelImageReference.updateMany({ owner: deadUser._id }, { status: 'deleting' });
            const imageReferenceList = await ModelImageReference.find({ owner: deadUser._id, status: 'deleting' });
            await Promise.all(imageReferenceList.map((imageReference) => this.bucket.delete(imageReference.key)));
            await ModelImageReference.deleteMany({ owner: deadUser._id });
            await FriendRequestModel.deleteMany({ $or: [{ senderId: deadUser._id }, { receiverId: deadUser._id }] });
            await FriendshipModel.deleteMany({ friendIds: { $in: [deadUser._id] } });
            await ModelDeadUser.deleteOne({ _id: deadUser._id });
         }
         catch (error) {
            console.error(`graveyardCleanup: failed for ${deadUser._id}, will retry next sweep`, error);
         }
      }
   }



   async searchUser({ _id, name, email, skip, limit, searchExact = false }: SearchUserParams): Promise<TypePaginatedList<UserRecord>> {
      const resultList = await UserModel.aggregate<{
         recordList: UserRecord[];
         countList: { count: number }[];
      }>([
         {
            $match: {
               ...(_id && { _id }),
               ...(!searchExact ? {
                  ...(name && { name: { $regex: escapeRegex(name), $options: 'i' } }),
                  ...(email && { name: { $regex: escapeRegex(email), $options: 'i' } }),
               } :
               {
                  ...(name && { name }),
                  ...(email && { email }),
               }),
            },
         },
         {
            $facet: {
               recordList: [
                  ...(skip ? [{ $skip: skip }] : []), 
                  ...(limit ? [{ $limit: limit }] : []), 
               ],
               countList: [{ $count: 'count' }],
            }
         }
      ]);
      const { recordList, countList } = resultList[0]!;

      return { list: recordList, count: countList[0]?.count ?? 0, firstItemIndex: skip ?? 0 }
   }



   @Protected
   async updatePassword(passwordHash: string): Promise<void> {
      await UserModel.updateOne(
         { _id: this.authorization.requireClientId() }, 
         { $set: { passwordHash } }
      )
      .orFail(() => { throw new AppErrorNotFound('user'); });
   }



   @Protected
   async updateUser({ name, email, bio, imageReferenceId }: UpdateUserParams): Promise<UserRecord> {
      return UserModel.findByIdAndUpdate(
         this.authorization.requireClientId(),
         { $set: { 
            ...(name && { name }), 
            ...(email && { email }), 
            ...(bio !== undefined && { bio }), 
            ...(imageReferenceId && { imageReferenceId }) } 
         },
         { new: true }
      ).lean<UserRecord>()
      .orFail(() => { throw new AppErrorNotFound('User'); });
   }



}