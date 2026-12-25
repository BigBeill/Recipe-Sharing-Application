import { sql } from "drizzle-orm"
import { usersTable } from "./users.table"
import { EmailSelectSchema, EmailUpdateSchema } from "./users.schema";
import TableGateway from "../../tableGateway";

//! Nothing here should ever reach the client, any repo setup to use this must be protected for authentication use only
//! DLP should be setup to prevent any objects branded as "email" do not get sent to client
export class EmailsTableGateway extends TableGateway<
   typeof usersTable,
   typeof EmailSelectSchema,
   undefined,
   typeof EmailUpdateSchema
> {
   protected readonly table = usersTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule = () => { return sql`false`; }
   protected readonly deleteAccessRule = undefined;

   protected readonly selectSchema = EmailSelectSchema;
   protected readonly insertSchema = undefined;
   protected readonly updateSchema = EmailUpdateSchema;

   protected readonly insertValues = () => { return {} }
}