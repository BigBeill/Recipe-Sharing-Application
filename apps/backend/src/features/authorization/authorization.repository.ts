import { FriendshipType } from "#features/relationships/domain/relationships.types.js";
import { tableFunctions, UserIdType } from "@recipe-sharing-application/database";
import { friendshipRepositoryPackage, friendshipsTable } from "@recipe-sharing-application/database/tables";

export class AuthorizationRepository {
   private readonly friendshipsTableFunctions: tableFunctions<typeof friendshipsTable>;

   constructor() {
      this.friendshipsTableFunctions = new tableFunctions(friendshipRepositoryPackage);
   }

   async searchFriendships(clientId: UserIdType): Promise<FriendshipType[]> {
      const recordList = await this.friendshipsTableFunctions.find({
         where: (table, { or, eq }) => { 
            return or(
               eq(table.userAId, clientId),
               eq(table.userBId, clientId),
            ); }
      });
      return recordList;
   }

}