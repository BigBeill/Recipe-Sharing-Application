import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { friendRequestsTable } from "./friendRequests.table";
import { IdSchema } from "../../global.schemas";
import { FriendshipInsertSchema } from "../friendships/friendships.schema";

export const friendRequestIdSchema = IdSchema.brand<"FriendRequestId">();
export type FriendRequestIdType = z.infer<typeof friendRequestIdSchema>;

export const FriendRequestSelectSchema = selectSchemaFor(friendRequestsTable).pick({
   id: true,
   senderId: true,
   receiverId: true,
}).brand<"FriendRequest">();
export type FriendRequestType = z.infer<typeof FriendRequestSelectSchema>;

export const FriendRequestInsertSchema = insertSchemaFor(friendRequestsTable).pick({
   receiverId: true,
}).brand<"FriendRequestInsert">();
export type FriendRequestDraft = z.infer<typeof FriendshipInsertSchema>;