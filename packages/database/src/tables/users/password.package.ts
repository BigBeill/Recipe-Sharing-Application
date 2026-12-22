import { RepositoryPackageType } from "#src/repositoryTableFunctions"
import { sql } from "drizzle-orm"
import { usersTable } from "./users.table"
import { PasswordSelectSchema, PasswordUpdateSchema } from "./users.schema";

export const passwordRepositoryPackage: RepositoryPackageType<typeof usersTable> = {
   table: usersTable,

   //! Nothing here should ever reach the client, any repo setup to use this must be protected for authentication use only
   //! DLP should be setup to prevent any objects branded as "password" do not get sent to client
   readAccess: () => { return sql`true`; },
   writeAccess: () => { return sql`false`; },

   selectSchema: PasswordSelectSchema,
   updateSchema: PasswordUpdateSchema,

   insertValues: () => { throw new Error("This repository should never create anything"); }
}