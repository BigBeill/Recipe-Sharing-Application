import { id, referenceId, timestamps } from "#src/columnHelper";
import { FriendshipIdType, UserIdType } from "#src/ids.types";
import { AnyPgColumn, pgTable } from "drizzle-orm/pg-core";
import { usersTable } from "../users/users.table";

export const friendshipsTable = pgTable('friendships', {
   id: id<FriendshipIdType>(),
   userAId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   userBId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   ...timestamps,
});