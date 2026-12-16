import { AnyPgColumn, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { timestamps } from "../columnHelper";


export const passwordResetTokensTable = pgTable ('password_reset_tokens', {
   userId: uuid().notNull().references((): AnyPgColumn => usersTable.id),
   tokenHash: text().notNull(),
   ...timestamps,
});