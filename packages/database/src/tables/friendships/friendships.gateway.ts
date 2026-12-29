import { eq, or, sql } from "drizzle-orm";
import { friendshipsTable } from "./friendships.table";
import { FriendshipInsertSchema, FriendshipSelectSchema } from "./friendships.schema";
import { AccessRule, TableGatewayDynamic } from "../../tableGateway";


export class FriendshipsTableGateway extends TableGatewayDynamic<
   typeof friendshipsTable,
   typeof FriendshipSelectSchema,
   typeof FriendshipInsertSchema,
   never
> {
   protected readonly table = friendshipsTable;

   protected readonly readAccessRule: AccessRule = () => {
      if (!this.clientId) { return sql`false`; }
      else { 
         return or(
            eq(friendshipsTable.userAId, this.clientId),
            eq(friendshipsTable.userBId, this.clientId),
         )!;
      }
   };
   protected readonly writeAccessRule: AccessRule = this.readAccessRule;
   protected readonly deleteAccessRule: AccessRule = this.writeAccessRule;

   protected readonly selectSchema = FriendshipSelectSchema;
   protected readonly insertSchema = FriendshipInsertSchema;
   protected readonly updateSchema = undefined;

   protected readonly insertDefaultValues: undefined
}