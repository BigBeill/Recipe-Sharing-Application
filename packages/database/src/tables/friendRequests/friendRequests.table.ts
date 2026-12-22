import { pgTable } from "drizzle-orm/pg-core";
import { FriendRequestIdType, UserIdType } from "#src/ids.types";
import { id, referenceId, timestamps } from "#src/columnHelper";
import { usersTable } from "../users/users.table";

export const friendRequestsTable = pgTable('friend_requests', {
   id: id<FriendRequestIdType>(),
   senderId: referenceId<UserIdType>(() => usersTable.id).notNull(),
   receiverId: referenceId<UserIdType>(() => usersTable.id).notNull(),
   ...timestamps,
});