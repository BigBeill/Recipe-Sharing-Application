import { eq, or, sql } from "drizzle-orm";
import { friendRequestsTable } from "./friendRequests.table";
import { FriendRequestInsertSchema, FriendRequestSelectSchema } from "./friendRequests.schema";
import { AccessRule, InsertDefaultValuesRule, TableGatewayDynamic } from "../../tableGateway";

export class FriendRequestsTableGateway extends TableGatewayDynamic<
   typeof friendRequestsTable,
   typeof FriendRequestSelectSchema,
   typeof FriendRequestInsertSchema,
   never
> {
   protected readonly table = friendRequestsTable;

   protected readonly readAccessRule: AccessRule  = () => {
      if (!this.clientId) { return sql`false`; }
      else {
         return or(
            eq(this.table.senderId, this.clientId),
            eq(this.table.receiverId, this.clientId),
         )!;
      }
   }
   protected readonly writeAccessRule: AccessRule = this.readAccessRule;
   protected readonly deleteAccessRule: AccessRule = this.writeAccessRule;

   protected readonly selectSchema = FriendRequestSelectSchema;
   protected readonly insertSchema = FriendRequestInsertSchema;
   protected readonly updateSchema = undefined;

   protected readonly insertDefaultValues: InsertDefaultValuesRule<typeof friendRequestsTable> = () => {
      if (!this.clientId) { throw new Error("Not signed in"); }
      else { return { senderId: this.clientId }; }
   }
   protected readonly updateMiddleware = undefined;
}