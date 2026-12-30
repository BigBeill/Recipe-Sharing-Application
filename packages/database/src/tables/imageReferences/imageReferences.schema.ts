import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import { imageReferencesTable } from "./imageReferences.table";
import { IdSchema } from "../../global.schemas";

export const ImageReferenceIdSchema = IdSchema.brand<"ImageReferenceId">();

export const ImageReferenceSelectSchema = selectSchemaFor(imageReferencesTable).pick({
   id: true,
   key: true,
   ownerId: true,
   status: true,
}).brand<"ImageReferenceSelect">();

export const ImageReferenceInsertSchema = insertSchemaFor(imageReferencesTable).pick({
   key: true,
   status: true,
}).brand<"ImageReferenceInsert">();

export const ImageReferenceUpdateSchema = updateSchemaFor(imageReferencesTable).pick({
   status: true,
}).partial().brand<"ImageReferenceUpdate">();