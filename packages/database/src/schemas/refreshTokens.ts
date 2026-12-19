import { AnyPgColumn, pgTable, text, uuid, date, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { id, timestamps } from "../columnHelper";

export const refreshTokensTable = pgTable('refresh_tokens', {
   id: id(),
   ownerId: uuid().notNull().references((): AnyPgColumn => usersTable.id),
   tokenHash: text().notNull(),
   expiresAt: timestamp().notNull(),
   ...timestamps,
});