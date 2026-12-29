import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { IdSchema } from "../../global.schemas";
import { friendshipsTable } from "./friendships.table";

export const FriendshipIdSchema = IdSchema.brand<"FriendshipId">();
export type FriendshipIdType = z.infer<typeof FriendshipIdSchema>;

export const FriendshipSelectSchema = selectSchemaFor(friendshipsTable).pick({
   id: true,
   userAId: true,
   userBId: true,
}).brand<"FriendRequest">();
export type friendshipType = z.infer<typeof FriendshipSelectSchema>;

export const FriendshipInsertSchema = insertSchemaFor(friendshipsTable).pick({
   userAId: true,
   userBId: true,
}).brand<"FriendRequestInsert">();
export type FriendshipDraft = z.infer<typeof FriendshipInsertSchema>;