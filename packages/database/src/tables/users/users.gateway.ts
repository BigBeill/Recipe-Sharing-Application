import { eq, sql } from "drizzle-orm";
import { usersTable } from "./users.table";
import { UserInsertSchema, UserSelectSchema, UserUpdateSchema } from "./users.schema";
import TableGateway, { AccessRule } from "../../tableGateway";

export class UsersTableGateway extends TableGateway<
   typeof usersTable,
   typeof UserSelectSchema,
   typeof UserInsertSchema,
   typeof UserUpdateSchema
> {
   protected readonly table = usersTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule: AccessRule =(access) => {
      if (!access.clientId) { return sql`false`; }
      else { return eq(usersTable.id, access.clientId); }
   }
   protected readonly deleteAccessRule = undefined;

   protected readonly selectSchema = UserSelectSchema;
   protected readonly insertSchema = UserInsertSchema;
   protected readonly updateSchema = UserUpdateSchema;

   protected readonly insertValues = () => { return {} }
}