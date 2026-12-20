import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { refreshTokensTable } from "../schemas";
import { insertSchemaFor, selectSchemaFor } from "../schemaHelper";

export const RefreshTokenSelectSchema = selectSchemaFor(refreshTokensTable).pick({
   id: true,
   ownerId: true,
   expiresAt: true,
}).brand<"RefreshToken">();

export const RefreshTokenInsertSchema = insertSchemaFor(refreshTokensTable).pick({
   ownerId: true,
   tokenHash: true,
   expiresAt: true,
}).brand<"RefreshTokenInsert">();