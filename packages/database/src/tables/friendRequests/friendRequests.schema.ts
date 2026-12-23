import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { friendRequestsTable } from "./friendRequests.table";
import { IdSchema } from "../../global.schemas";

const friendRequestIdSchema = IdSchema.brand<"FriendRequestId">();
export type FriendRequestIdType = z.infer<typeof friendRequestIdSchema>;

export const FriendRequestSelectSchema = selectSchemaFor(friendRequestsTable).pick({
   id: true,
   senderId: true,
   receiverId: true,
}).brand<"FriendRequest">();

export const FriendRequestInsertSchema = insertSchemaFor(friendRequestsTable).pick({
   senderId: true,
   receiverId: true,
}).brand<"FriendRequestInsert">();