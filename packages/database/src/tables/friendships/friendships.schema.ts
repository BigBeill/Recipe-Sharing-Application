import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { IdSchema } from "../../global.schemas";
import { friendshipsTable } from "./friendships.table";

const friendshipIdSchema = IdSchema.brand<"FriendshipId">();
export type friendshipIdType = z.infer<typeof friendshipIdSchema>;

export const FriendshipSelectSchema = selectSchemaFor(friendshipsTable).pick({
   id: true,
   userAId: true,
   userBId: true,
}).brand<"FriendRequest">();

export const FriendshipInsertSchema = insertSchemaFor(friendshipsTable).pick({
   userAId: true,
   userBId: true,
}).brand<"FriendRequestInsert">();