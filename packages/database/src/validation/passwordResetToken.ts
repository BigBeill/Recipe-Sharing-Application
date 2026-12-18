import { createInsertSchema } from "drizzle-orm/zod";
import { passwordResetTokensTable } from "../schemas";

export const PasswordResetTokenInsertSchema = createInsertSchema(passwordResetTokensTable).pick({
   id: true,
   userId: true,
   tokenHash: true,
});

export const PasswordResetTokenSelectSchema = createInsertSchema(passwordResetTokensTable).pick({
   id: true,
   userId: true,
   tokenHash: true,
   expiresAt: true,
});