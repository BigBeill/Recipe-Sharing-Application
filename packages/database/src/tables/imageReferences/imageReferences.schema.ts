import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import { imageReferencesTable } from "./imageReferences.table";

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