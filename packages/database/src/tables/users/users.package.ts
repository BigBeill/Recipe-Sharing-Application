import { RepositoryPackageType } from "#src/repositoryTableFunctions";
import { eq, sql } from "drizzle-orm";
import { usersTable } from "./users.table";
import { UserInsertSchema, UserSelectSchema, UserUpdateSchema } from "./users.schema";

export const usersRepositoryPackage: RepositoryPackageType<typeof usersTable> = {
   table: usersTable,
   
   readAccess: () => {
      return sql`true`;
   },

   writeAccess: (access) => {
      if (!access.clientId) { return sql`false`; }
      else { return eq(usersTable.id, access.clientId); }
   },

   selectSchema: UserSelectSchema,
   insertSchema: UserInsertSchema,
   updateSchema: UserUpdateSchema,

   insertValues: () => { return {} }
}