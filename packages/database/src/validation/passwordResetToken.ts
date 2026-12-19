import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { passwordResetTokensTable } from "../schemas";

export const PasswordResetTokenSelectSchema = createSelectSchema(passwordResetTokensTable).pick({
   id: true,
   ownerId: true,
}).brand<"PasswordResetToken">();

export const PasswordResetTokenInsertSchema = createInsertSchema(passwordResetTokensTable).pick({
   ownerId: true,
   tokenHash: true,
   expiresAt: true,
}).brand<"PasswordResetTokenInsert">();