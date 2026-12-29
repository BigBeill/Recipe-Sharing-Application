import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { refreshTokensTable } from "./refreshTokens.table";
import { IdSchema } from "../../global.schemas";

export const RefreshTokenIdSchema = IdSchema.brand<"RefreshTokenId">();
export type RefreshTokenIdType = z.infer<typeof RefreshTokenIdSchema>;

export const RefreshTokenSelectSchema = selectSchemaFor(refreshTokensTable).pick({
   id: true,
   ownerId: true,
   expiresAt: true,
}).brand<"RefreshToken">();
export type RefreshTokenType = z.infer<typeof RefreshTokenSelectSchema>;

export const RefreshTokenInsertSchema = insertSchemaFor(refreshTokensTable).pick({
   ownerId: true,
   tokenHash: true,
   expiresAt: true,
}).brand<"RefreshTokenInsert">();
export type RefreshTokenDraft = z.infer<typeof RefreshTokenInsertSchema>;