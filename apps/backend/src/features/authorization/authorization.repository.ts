import { FriendshipType } from "#features/relationships/domain/relationships.types.js";
import { FriendshipsTable, UserIdType } from "@recipe-sharing-application/database/tables";

export class AuthorizationRepository {
   private readonly friendshipsTableFunctions = new FriendshipsTable();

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