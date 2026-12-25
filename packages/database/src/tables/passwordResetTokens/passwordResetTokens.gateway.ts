import { sql } from "drizzle-orm";
import { passwordResetTokensTable } from "./passwordResetTokens.table";
import { PasswordResetTokenInsertSchema, PasswordResetTokenSelectSchema } from "./passwordResetTokens.schema";
import TableGateway, { InsertValuesRule } from "../../tableGateway";

export class PasswordResetTokensTableGateway extends TableGateway<
   typeof passwordResetTokensTable,
   typeof PasswordResetTokenSelectSchema,
   typeof PasswordResetTokenInsertSchema,
   undefined
> {
   protected readonly table = passwordResetTokensTable

   protected readonly readAccessRule = () => { return sql`true`; };
   protected readonly writeAccessRule = () => { return sql`false`; };
   protected readonly deleteAccessRule = () => { return sql`true`; };

   protected readonly selectSchema = PasswordResetTokenSelectSchema;
   protected readonly insertSchema = PasswordResetTokenInsertSchema;
   protected readonly updateSchema = undefined;

   protected readonly insertValues: InsertValuesRule<typeof passwordResetTokensTable> = () => { return {}; }
}