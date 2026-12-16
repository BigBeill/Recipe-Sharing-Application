import { AnyPgColumn, pgTable, text, uuid, date } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { timestamps } from "../columnHelper";

export const refreshTokensTable = pgTable('password_reset_tokens', {
   userId: uuid().notNull().references((): AnyPgColumn => usersTable.id),
   hash: text().notNull(),
   ...timestamps,
});