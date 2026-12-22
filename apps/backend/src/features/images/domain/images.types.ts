import { ImageReferenceInsertSchema, ImageReferenceSelectSchema, ImageReferenceUpdateSchema } from "@recipe-sharing-application/database/validation";
import { z } from "zod/v4-mini";


export type ImageReferenceType = z.infer<typeof ImageReferenceSelectSchema>;
export type ImageReferenceDraft = z.infer<typeof ImageReferenceInsertSchema>;
export type ImageReferenceFragment = z.infer<typeof ImageReferenceUpdateSchema>;