import { RepositoryPackageType } from "#src/repositoryTableFunctions";
import { sql } from "drizzle-orm";
import { refreshTokensTable } from "./refreshTokens.table";
import { RefreshTokenInsertSchema, RefreshTokenSelectSchema } from "./refreshTokens.schema";

export const refreshTokensRepositoryPackage: RepositoryPackageType<typeof refreshTokensTable> = {
   table: refreshTokensTable,

   readAccess: () => { return sql`true`; },
   writeAccess: () => { return sql`false`; },
   deleteAccess: () => { return sql`true`; },

   selectSchema: RefreshTokenSelectSchema,
   insertSchema: RefreshTokenInsertSchema,

   insertValues: () => { return {}; },
}