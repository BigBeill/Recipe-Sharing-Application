import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import { friendRequestsTable } from "./friendRequests.schema";

export const FriendRequestSelectSchema = selectSchemaFor(friendRequestsTable).pick({
   id: true,
   senderId: true,
   receiverId: true,
}).brand<"FriendRequest">();

export const FriendRequestInsertSchema = insertSchemaFor(friendRequestsTable).pick({
   senderId: true,
   receiverId: true,
}).brand<"FriendRequestInsert">();