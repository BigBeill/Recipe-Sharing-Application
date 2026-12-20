import { imageReferencesTable, ImageReferenceStatus } from "../schemas/imageReferences";
import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "../schemaHelper";

export { ImageReferenceStatus };

export const ImageReferenceSelectSchema = selectSchemaFor(imageReferencesTable).pick({
   id: true,
   key: true,
   ownerId: true,
   status: true,
}).brand<"ImageReference">();

export const ImageReferenceInsertSchema = insertSchemaFor(imageReferencesTable).pick({
   key: true,
   ownerId: true,
   status: true,
}).brand<"ImageReferenceInsert">();

export const ImageReferenceUpdateSchema = updateSchemaFor(imageReferencesTable).pick({
   status: true,
}).brand<"ImageReferenceUpdate">();