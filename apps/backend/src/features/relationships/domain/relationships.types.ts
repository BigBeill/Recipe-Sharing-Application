export interface TypeRelationship {
   id: string;
   ownerId: string;
   targetId: string;
   type: "friend" | "requestReceived" | "requestSent";
}