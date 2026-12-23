import { AnyPgColumn, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../../columnHelper";
import { usersTable } from "../users/users.table";
import { UserIdType } from "../users/users.schema";
import { PasswordResetTokenIdType } from "./passwordResetTokens.schema";

export const passwordResetTokensTable = pgTable ('password_reset_tokens', {
   id: id<PasswordResetTokenIdType>(),
   ownerId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   tokenHash: text().notNull(),
   expiresAt: timestamp().notNull(),
   ...timestamps,
});