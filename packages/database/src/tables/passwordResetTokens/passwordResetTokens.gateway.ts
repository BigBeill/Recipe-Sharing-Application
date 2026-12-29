import { sql } from "drizzle-orm";
import { passwordResetTokensTable } from "./passwordResetTokens.table";
import { PasswordResetTokenInsertSchema, PasswordResetTokenSelectSchema } from "./passwordResetTokens.schema";
import { TableGatewayDynamic } from "../../tableGateway";

export class PasswordResetTokensTableGateway extends TableGatewayDynamic<
   typeof passwordResetTokensTable,
   typeof PasswordResetTokenSelectSchema,
   typeof PasswordResetTokenInsertSchema,
   never
> {
   protected readonly table = passwordResetTokensTable

   protected readonly readAccessRule = () => { return sql`true`; };
   protected readonly writeAccessRule = () => { return sql`false`; };
   protected readonly deleteAccessRule = () => { return sql`true`; };

   protected readonly selectSchema = PasswordResetTokenSelectSchema;
   protected readonly insertSchema = PasswordResetTokenInsertSchema;
   protected readonly updateSchema = undefined;

   protected readonly insertDefaultValues = undefined;
}