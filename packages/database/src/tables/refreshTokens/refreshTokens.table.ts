import { AnyPgColumn, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../../columnHelper";
import { RefreshTokenIdType, UserIdType } from "../../ids.types";
import { usersTable } from "../users/users.table";

export const refreshTokensTable = pgTable('refresh_tokens', {
   id: id<RefreshTokenIdType>(),
   ownerId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   tokenHash: text().notNull(),
   expiresAt: timestamp().notNull(),
   ...timestamps,
});