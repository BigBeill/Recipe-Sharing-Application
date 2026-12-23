import { id, referenceId, timestamps } from "#src/columnHelper";
import { AnyPgColumn, pgTable } from "drizzle-orm/pg-core";
import { usersTable } from "../users/users.table";
import { friendshipIdType } from "./friendships.schema";
import { UserIdType } from "../users/users.schema";

export const friendshipsTable = pgTable('friendships', {
   id: id<friendshipIdType>(),
   userAId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   userBId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   ...timestamps,
});