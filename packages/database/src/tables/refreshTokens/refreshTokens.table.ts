import { AnyPgColumn, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../../columnHelper";
import { usersTable } from "../users/users.table";
import { RefreshTokenIdSchema } from "./refreshTokens.schema";
import { UserIdSchema } from "../users/users.schema";

export const refreshTokensTable = pgTable('refresh_tokens', {
   id: id<typeof RefreshTokenIdSchema>(),
   ownerId: referenceId<typeof UserIdSchema>((): AnyPgColumn => usersTable.id).notNull(),
   tokenHash: text().notNull(),
   expiresAt: timestamp().notNull(),
   ...timestamps,
});