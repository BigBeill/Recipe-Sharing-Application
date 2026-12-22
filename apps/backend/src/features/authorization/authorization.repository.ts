import { FriendshipType } from "#features/relationships/domain/relationships.types.js";
import { database, UserIdType } from "@recipe-sharing-application/database";
import { friendshipsTable } from "@recipe-sharing-application/database/schemas";
import { FriendshipSelectSchema } from "@recipe-sharing-application/database/validation";
import { eq, or } from "drizzle-orm";

export class AuthorizationRepository {

   async searchFriendships(clientId: UserIdType): Promise<FriendshipType[]> {
      const table = friendshipsTable;
      const recordList = await database
         .select({
            id: table.id,
            userAId: table.userAId,
            userBId: table.userBId,
         })
         .from(table)
         .where(
            or(
               eq(table.userAId, clientId),
               eq(table.userBId, clientId),
            )
         )
      return recordList.map((record) => { return FriendshipSelectSchema.parse(record); });
   }

}