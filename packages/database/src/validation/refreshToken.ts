import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { refreshTokensTable } from "../schemas";

export const RefreshTokenSelectSchema = createSelectSchema(refreshTokensTable).pick({
   id: true,
   ownerId: true,
   expiresAt: true,
}).brand<"RefreshToken">();

export const RefreshTokenInsertSchema = createInsertSchema(refreshTokensTable).pick({
   ownerId: true,
   tokenHash: true,
   expiresAt: true,
}).brand<"RefreshTokenInsert">();