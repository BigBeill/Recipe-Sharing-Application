import { eq, sql } from "drizzle-orm";
import { usersTable } from "./users.table";
import { UserInsertSchema, UserSelectSchema, UserUpdateSchema } from "./users.schema";
import { AccessRule, IncomingDataRule, OutgoingDataRule, TableGatewayDynamic } from "../../tableGateway";

export class UsersTableGateway extends TableGatewayDynamic<
   typeof usersTable,
   typeof UserSelectSchema,
   typeof UserInsertSchema,
   typeof UserUpdateSchema
> {
   protected readonly table = usersTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule: AccessRule =() => {
      if (!this.clientId) { return sql`false`; }
      else { return eq(usersTable.id, this.clientId); }
   }
   protected readonly deleteAccessRule = this.writeAccessRule;

   protected readonly selectSchema = UserSelectSchema;
   protected readonly insertSchema = UserInsertSchema;
   protected readonly updateSchema = UserUpdateSchema;

   protected readonly selectMiddleware: OutgoingDataRule<typeof UserSelectSchema, typeof UserSelectSchema> = async (outgoingObject) => {
      return outgoingObject;
   }
   protected readonly insertMiddleware: IncomingDataRule<typeof usersTable, typeof UserInsertSchema> = async (incomingObject) => {
      return incomingObject;
   }
   protected readonly updateMiddleware: IncomingDataRule<typeof usersTable, typeof UserUpdateSchema> = async (incomingObject) => {
      return incomingObject;
   }
}