import { AnyPgColumn, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../../columnHelper";
import { usersTable } from "../users/users.table";
import { RefreshTokenIdType } from "./refreshTokens.schema";
import { UserIdType } from "../users/users.schema";

export const refreshTokensTable = pgTable('refresh_tokens', {
   id: id<RefreshTokenIdType>(),
   ownerId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   tokenHash: text().notNull(),
   expiresAt: timestamp().notNull(),
   ...timestamps,
});