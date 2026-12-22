import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import { passwordResetTokensTable } from "./passwordResetTokens.table";

export const PasswordResetTokenSelectSchema = selectSchemaFor(passwordResetTokensTable).pick({
   id: true,
   ownerId: true,
}).brand<"PasswordResetToken">();

export const PasswordResetTokenInsertSchema = insertSchemaFor(passwordResetTokensTable).pick({
   ownerId: true,
   tokenHash: true,
   expiresAt: true,
}).brand<"PasswordResetTokenInsert">();