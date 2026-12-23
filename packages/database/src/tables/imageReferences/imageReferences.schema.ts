import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { imageReferencesTable } from "./imageReferences.table";
import { IdSchema } from "../../global.schemas";

export const imageReferenceIdSchema = IdSchema.brand<"ImageReferenceId">();
export type ImageReferenceIdType = z.infer<typeof imageReferenceIdSchema>;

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