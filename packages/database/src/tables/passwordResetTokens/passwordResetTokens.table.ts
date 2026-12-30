import { AnyPgColumn, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../../columnHelper";
import { usersTable } from "../users/users.table";
import { PasswordResetTokenIdSchema } from "./passwordResetTokens.schema";
import { UserIdSchema } from "../users/users.schema";

export const passwordResetTokensTable = pgTable ('password_reset_tokens', {
   id: id<typeof PasswordResetTokenIdSchema>(),
   ownerId: referenceId<typeof UserIdSchema>((): AnyPgColumn => usersTable.id).notNull(),
   tokenHash: text().notNull(),
   expiresAt: timestamp().notNull(),
   ...timestamps,
});