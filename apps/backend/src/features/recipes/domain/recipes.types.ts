import { RecipeInsertSchema, RecipeSelectSchema } from "@recipe-sharing-application/database/tables";
import z from "zod";

export type RecipeType = z.infer<typeof RecipeSelectSchema>;
export type RecipeDraft = z.infer<typeof RecipeInsertSchema>;