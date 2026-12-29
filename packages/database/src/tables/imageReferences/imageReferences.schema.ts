import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { imageReferencesTable } from "./imageReferences.table";
import { IdSchema } from "../../global.schemas";

export const ImageReferenceIdSchema = IdSchema.brand<"ImageReferenceId">();
export type ImageReferenceIdType = z.infer<typeof ImageReferenceIdSchema>;

export const ImageReferenceSelectSchema = selectSchemaFor(imageReferencesTable).pick({
   id: true,
   key: true,
   ownerId: true,
   status: true,
}).brand<"ImageReferenceSelect">();
export type ImageReferenceType = z.infer<typeof ImageReferenceSelectSchema>;

export const ImageReferenceInsertSchema = insertSchemaFor(imageReferencesTable).pick({
   key: true,
   status: true,
}).brand<"ImageReferenceInsert">();
export type ImageReferenceDraft = z.input<typeof ImageReferenceInsertSchema>;

export const ImageReferenceUpdateSchema = updateSchemaFor(imageReferencesTable).pick({
   id: true,
   status: true,
}).partial().required({
   id: true
}).brand<"ImageReferenceUpdate">();
export type ImageUpdateSegment = z.input<typeof ImageReferenceUpdateSchema>;