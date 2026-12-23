import { eq, or, sql } from "drizzle-orm";
import { friendRequestsTable } from "./friendRequests.table";
import { FriendRequestInsertSchema, FriendRequestSelectSchema } from "./friendRequests.schema";
import tableGateway, { AccessRule, InsertValuesRule } from "../../tableGateway";

export default class FriendRequestsTableGateway extends tableGateway<typeof friendRequestsTable> {
   protected readonly table = friendRequestsTable;

   protected readonly readAccessRule: AccessRule  = (access) => {
      if (!access.clientId) { return sql`false`; }
      else {
         return or(
            eq(this.table.senderId, access.clientId),
            eq(this.table.receiverId, access.clientId),
         )!;
      }
   }
   protected readonly writeAccessRule = undefined;
   protected readonly deleteAccessRule = undefined;

   protected readonly selectSchema = FriendRequestSelectSchema;
   protected readonly insertSchema = FriendRequestInsertSchema;
   protected readonly updateSchema = undefined;

   protected readonly insertValues: InsertValuesRule<typeof friendRequestsTable> = (clientId) => {
      if (!clientId) { throw new Error("Not signed in"); }
      else { return {}; }
   }
}