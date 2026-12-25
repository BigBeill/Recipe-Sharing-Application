import { eq, or, sql } from "drizzle-orm";
import { friendshipsTable } from "./friendships.table";
import { FriendshipInsertSchema, FriendshipSelectSchema } from "./friendships.schema";
import TableGateway, { AccessRule, InsertValuesRule } from "../../tableGateway";


export class FriendshipsTableGateway extends TableGateway<
   typeof friendshipsTable,
   typeof FriendshipSelectSchema,
   typeof FriendshipInsertSchema,
   undefined
> {
   protected readonly table = friendshipsTable;

   protected readonly readAccessRule: AccessRule = (access) => {
      if (!access.clientId) { return sql`false`; }
      else { 
         return or(
            eq(friendshipsTable.userAId, access.clientId),
            eq(friendshipsTable.userBId, access.clientId),
         )!;
      }
   };
   protected readonly writeAccessRule = undefined;
   protected readonly deleteAccessRule = undefined;

   protected readonly selectSchema = FriendshipSelectSchema;
   protected readonly insertSchema = FriendshipInsertSchema;
   protected readonly updateSchema = undefined;

   protected readonly insertValues: InsertValuesRule<typeof friendshipsTable> = (clientId) => {
      if (!clientId) { throw new Error("Not signed in"); }
      else { return {}; }
   }
}