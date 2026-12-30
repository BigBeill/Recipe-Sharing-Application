import { pgTable } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "#src/columnHelper";
import { usersTable } from "../users/users.table";
import { friendRequestIdSchema } from "./friendRequests.schema";
import { UserIdSchema } from "../users/users.schema";

export const friendRequestsTable = pgTable('friend_requests', {
   id: id<typeof friendRequestIdSchema>(),
   senderId: referenceId<typeof UserIdSchema>(() => usersTable.id).notNull(),
   receiverId: referenceId<typeof UserIdSchema>(() => usersTable.id).notNull(),
   ...timestamps,
});