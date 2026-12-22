import { RepositoryPackageType } from "#src/repositoryTableFunctions";
import { eq, or, sql } from "drizzle-orm";
import { friendshipsTable } from "./friendships.table";
import { FriendshipInsertSchema, FriendshipSelectSchema } from "./friendships.schema";

export const friendshipRepositoryPackage: RepositoryPackageType<typeof friendshipsTable> = {
   table: friendshipsTable,

   readAccess: (access) => {
      if (!access.clientId) { return sql`false`; }
      else { 
         return or(
            eq(friendshipsTable.userAId, access.clientId),
            eq(friendshipsTable.userBId, access.clientId),
         )!;
      }
   },

   selectSchema: FriendshipSelectSchema,
   insertSchema: FriendshipInsertSchema,

   insertValues: ({ clientId }) => {
      if (!clientId) { throw new Error("Not signed in"); }
      else { return {}; }
   }
}