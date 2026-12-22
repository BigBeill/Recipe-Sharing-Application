import { RepositoryPackageType } from "#src/repositoryTableFunctions";
import { sql } from "drizzle-orm";
import { passwordResetTokensTable } from "./passwordResetTokens.table";
import { PasswordResetTokenInsertSchema, PasswordResetTokenSelectSchema } from "./passwordResetTokens.schema";

export const passwordResetTokenRepositoryPackage: RepositoryPackageType<typeof passwordResetTokensTable> = {
   table: passwordResetTokensTable,

   readAccess: () => { return sql`true`; },
   writeAccess: () => { return sql`false`; },
   deleteAccess: () => { return sql`true`; },

   selectSchema: PasswordResetTokenSelectSchema,
   insertSchema: PasswordResetTokenInsertSchema,

   insertValues: () => { return {}; },
}