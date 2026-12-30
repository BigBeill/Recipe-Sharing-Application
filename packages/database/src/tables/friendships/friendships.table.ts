import { id, referenceId, timestamps } from "#src/columnHelper";
import { AnyPgColumn, pgTable } from "drizzle-orm/pg-core";
import { usersTable } from "../users/users.table";
import { FriendshipIdSchema } from "./friendships.schema";
import { UserIdSchema } from "../users/users.schema";

export const friendshipsTable = pgTable('friendships', {
   id: id<typeof FriendshipIdSchema>(),
   userAId: referenceId<typeof UserIdSchema>((): AnyPgColumn => usersTable.id).notNull(),
   userBId: referenceId<typeof UserIdSchema>((): AnyPgColumn => usersTable.id).notNull(),
   ...timestamps,
});