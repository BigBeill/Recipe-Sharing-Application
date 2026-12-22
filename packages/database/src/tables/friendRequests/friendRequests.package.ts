import { RepositoryTablePackageType } from "#src/repositoryTableFunctions";
import { eq, or, sql } from "drizzle-orm";
import { friendRequestsTable } from "./friendRequests.schema";
import { FriendRequestInsertSchema, FriendRequestSelectSchema } from "./friendRequests.validator";

export const FriendRequestRepositoryPackage: RepositoryTablePackageType<typeof friendRequestsTable> = {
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

   writeAccess: (access) => { 
      if (!access.clientId) { return sql`false`; }
      else {
         return eq(friendRequestsTable.receiverId, access.clientId);
      }
   },

   deleteAccess: (access) => {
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
      return { senderId: clientId };
   },
}