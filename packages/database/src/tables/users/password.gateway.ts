import { sql } from "drizzle-orm"
import { usersTable } from "./users.table"
import { PasswordSelectSchema, PasswordUpdateSchema } from "./users.schema";
import { IncomingDataRule, OutgoingDataRule, TableGatewayDynamic } from "../../tableGateway";

//! Nothing here should ever reach the client, any repo setup to use this must be protected for authentication use only
//! DLP should be setup to prevent any objects branded as "password" do not get sent to client
export class PasswordsTableGateway extends TableGatewayDynamic<
   typeof usersTable,
   typeof PasswordSelectSchema,
   never,
   typeof PasswordUpdateSchema
> {
   protected readonly table = usersTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule = () => { return sql`false`; }
   protected readonly deleteAccessRule = () => { return sql`false` }

   protected readonly selectSchema = PasswordSelectSchema;
   protected readonly insertSchema = undefined;
   protected readonly updateSchema = PasswordUpdateSchema;

   protected readonly selectMiddleware: OutgoingDataRule<typeof PasswordSelectSchema, typeof PasswordSelectSchema> = async (outgoingObject) => {
      return outgoingObject;
   }
   protected readonly insertMiddleware = undefined;
   protected readonly updateMiddleware: IncomingDataRule<typeof usersTable, typeof PasswordUpdateSchema> = async (incomingObject) => {
      return incomingObject;
   }
}