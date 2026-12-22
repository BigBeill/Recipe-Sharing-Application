import { RepositoryPackageType } from "#src/repositoryTableFunctions";
import { eq, or, sql } from "drizzle-orm";
import { friendRequestsTable } from "./friendRequests.table";
import { FriendRequestInsertSchema, FriendRequestSelectSchema } from "./friendRequests.schema";

export const friendRequestRepositoryPackage: RepositoryPackageType<typeof friendRequestsTable> = {
   table: friendRequestsTable,

   readAccess: (access) => {
      if (!access.clientId) { return sql`false`; }
      else {
         return or(
            eq(friendRequestsTable.senderId, access.clientId),
            eq(friendRequestsTable.receiverId, access.clientId),
         )!;
      }
   },

   selectSchema: FriendRequestSelectSchema,
   insertSchema: FriendRequestInsertSchema,

   insertValues: ({ clientId }) => {
      if (!clientId) { throw new Error("Not signed in"); }
      else { return {}; }
   },
}