import { createInsertSchema } from "drizzle-orm/zod";
import { refreshTokensTable } from "../schemas";

export const RefreshTokenInsertSchema = createInsertSchema(refreshTokensTable).pick({
   id: true,
   userId: true,
   tokenHash: true,
});

export const RefreshTokenSelectSchema = createInsertSchema(refreshTokensTable).pick({
   id: true,
   userId: true,
   tokenHash: true,
   expiresAt: true,
});