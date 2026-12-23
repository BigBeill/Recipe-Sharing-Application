import { pgTable } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "#src/columnHelper";
import { usersTable } from "../users/users.table";
import { FriendRequestIdType } from "./friendRequests.schema";
import { UserIdType } from "../users/users.schema";

export const friendRequestsTable = pgTable('friend_requests', {
   id: id<FriendRequestIdType>(),
   senderId: referenceId<UserIdType>(() => usersTable.id).notNull(),
   receiverId: referenceId<UserIdType>(() => usersTable.id).notNull(),
   ...timestamps,
});