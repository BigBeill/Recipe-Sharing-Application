import { friendRequestIdSchema, friendshipIdSchema, UserIdSchema } from "@recipe-sharing-application/database";
import { FriendRequestInsertSchema, FriendRequestSelectSchema, FriendshipInsertSchema, FriendshipSelectSchema } from "@recipe-sharing-application/database/validation";
import z from "zod";

export interface TypeRelationship {
   id: string;
   ownerId: string;
   targetId: string;
   type: "friend" | "requestReceived" | "requestSent";
}

export const friendshipTypeStatus = z.enum(["friend", "requestReceived", "requestSent"]);

export const RelationshipSchema = z.object({
   id: friendshipIdSchema || friendRequestIdSchema,
   ownerId: UserIdSchema,
   targetId: UserIdSchema,
   type: friendshipTypeStatus,
}).brand<"Relationship">();
export type RelationshipType = z.infer<typeof RelationshipSchema>;

export type FriendRequestType = z.infer<typeof FriendRequestSelectSchema>;
export type FriendRequestDraft = z.infer<typeof FriendRequestInsertSchema>;

export type FriendshipType = z.infer<typeof FriendshipSelectSchema>;
export type FriendshipDraft = z.infer<typeof FriendshipInsertSchema>;