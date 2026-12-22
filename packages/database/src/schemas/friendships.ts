import { AnyPgColumn, pgTable, text } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../columnHelper";
import { FriendshipIdType, UserIdType } from "../ids.types";
import { usersTable } from "./users";



export const friendshipsTable = pgTable('friendships', {
   id: id<FriendshipIdType>(),
   userAId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   userBId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   ...timestamps,
});