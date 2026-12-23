import { sql } from "drizzle-orm"
import { usersTable } from "./users.table"
import { PasswordSelectSchema, PasswordUpdateSchema } from "./users.schema";
import tableGateway from "../../tableGateway";

//! Nothing here should ever reach the client, any repo setup to use this must be protected for authentication use only
//! DLP should be setup to prevent any objects branded as "password" do not get sent to client
export default class emailsTableGateway extends tableGateway<typeof usersTable> {
   protected readonly table = usersTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule = () => { return sql`false`; }
   protected readonly deleteAccessRule = undefined;

   protected readonly selectSchema = PasswordSelectSchema;
   protected readonly insertSchema = undefined;
   protected readonly updateSchema = PasswordUpdateSchema;

   protected readonly insertValues = () => { return {} }
}