import { passwordResetTokensTable } from "../schemas";
import { insertSchemaFor, selectSchemaFor } from "../schemaHelper";

export const PasswordResetTokenSelectSchema = selectSchemaFor(passwordResetTokensTable).pick({
   id: true,
   ownerId: true,
}).brand<"PasswordResetToken">();

export const PasswordResetTokenInsertSchema = insertSchemaFor(passwordResetTokensTable).pick({
   ownerId: true,
   tokenHash: true,
   expiresAt: true,
}).brand<"PasswordResetTokenInsert">();