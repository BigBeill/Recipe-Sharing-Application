import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import { refreshTokensTable } from "./refreshTokens.table";
import { IdSchema } from "../../global.schemas";

export const RefreshTokenIdSchema = IdSchema.brand<"RefreshTokenId">();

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