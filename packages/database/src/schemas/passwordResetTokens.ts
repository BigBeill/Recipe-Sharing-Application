import { AnyPgColumn, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { id, timestamps } from "../columnHelper";


export const passwordResetTokensTable = pgTable ('password_reset_tokens', {
   id: id(),
   ownerId: uuid().notNull().references((): AnyPgColumn => usersTable.id),
   tokenHash: text().notNull(),
   expiresAt: timestamp().notNull(),
   ...timestamps,
});