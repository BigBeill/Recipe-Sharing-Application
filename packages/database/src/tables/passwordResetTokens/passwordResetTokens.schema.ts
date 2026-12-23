import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { passwordResetTokensTable } from "./passwordResetTokens.table";
import { IdSchema } from "../../global.schemas";

export const PasswordResetTokenIdSchema = IdSchema.brand<"TokenId">();
export type PasswordResetTokenIdType = z.infer<typeof PasswordResetTokenIdSchema>;

export const PasswordResetTokenSelectSchema = selectSchemaFor(passwordResetTokensTable).pick({
   id: true,
   ownerId: true,
}).brand<"PasswordResetToken">();

export const PasswordResetTokenInsertSchema = insertSchemaFor(passwordResetTokensTable).pick({
   ownerId: true,
   tokenHash: true,
   expiresAt: true,
}).brand<"PasswordResetTokenInsert">();