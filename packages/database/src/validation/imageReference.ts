import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-orm/zod";
import { imageReferencesTable, ImageReferenceStatus } from "../schemas/imageReferences";

export { ImageReferenceStatus };

export const ImageReferenceSelectSchema = createSelectSchema(imageReferencesTable).pick({
   id: true,
   key: true,
   ownerId: true,
   status: true,
}).brand<"ImageReference">();

export const ImageReferenceInsertSchema = createInsertSchema(imageReferencesTable).pick({
   key: true,
   ownerId: true,
   status: true,
}).brand<"ImageReferenceInsert">();

export const ImageReferenceUpdateSchema = createUpdateSchema(imageReferencesTable).pick({
   status: true,
}).brand<"ImageReferenceUpdate">();