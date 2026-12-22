import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import { friendshipsTable } from "./friendships.table";

export const FriendshipSelectSchema = selectSchemaFor(friendshipsTable).pick({
   id: true,
   userAId: true,
   userBId: true,
}).brand<"FriendRequest">();

export const FriendshipInsertSchema = insertSchemaFor(friendshipsTable).pick({
   userAId: true,
   userBId: true,
}).brand<"FriendRequestInsert">();