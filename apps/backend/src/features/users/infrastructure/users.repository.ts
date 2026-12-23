import type { Types } from "mongoose";
import { escapeRegex } from "../../../common/utils/filter";
import { UserModel, type UserRecord } from "../domain/user.schema";
import type { TypeUserDraft } from "../domain/users.types";
import type { TypePaginatedList } from "../../../common/domain/types.common";
import { Protected } from "../../authorization/decorators/Protected";
import { AccessControlled } from "../../authorization/decorators/ProtectedRepositoryDatabaseFunctions";
import { AppErrorNotFound } from "../../../global/departingData/errorClasses";
import type { AuthorizationService } from "../../authorization/authorization.service";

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

   constructor({
      authorizationService,
   } : {
      authorizationService: AuthorizationService,
   }) {
      super({ authorizationService });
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