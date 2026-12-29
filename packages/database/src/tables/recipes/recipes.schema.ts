import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { recipesTable } from "./recipes.table";
import { IdSchema } from "../../global.schemas";
import { RecipeIngredientInsertSchema, RecipeIngredientSelectSchema } from "../recipeIngredients/recipeIngredients.schema";
import { ImageReferenceSelectSchema } from "../imageReferences/imageReferences.schema";

export const RecipeIdSchema = IdSchema.brand<"RecipeId">();
export type RecipeIdType = z.infer<typeof RecipeIdSchema>;

export const RecipeSelectSchema = selectSchemaFor(recipesTable).pick({
   id: true,
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibility: true,
}).brand<"RecipeSelect">();

export const RecipeInsertSchema = insertSchemaFor(recipesTable).pick({
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibility: true,
}).brand<"RecipeInsert">().extend({
   ingredientList: RecipeIngredientSelectSchema.array()
});
export type RecipeDraft = z.input<typeof RecipeInsertSchema>;

export const RecipeUpdateSchema = updateSchemaFor(recipesTable).pick({
   id: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibility: true,
}).extend({
   ingredientList: RecipeIngredientInsertSchema.array()
}).partial().required({ 
   id: true 
}).brand<"RecipeUpdate">();
export type RecipeSegment = z.input<typeof RecipeUpdateSchema>;

export const RecipeResolvedSchema = RecipeSelectSchema.omit({
   imageReferenceId: true
}).extend({
   imageReference: ImageReferenceSelectSchema.optional(),
   ingredientList: RecipeIngredientSelectSchema.array()
}).brand<"RecipeResolved">();
export type RecipeType = z.infer<typeof RecipeResolvedSchema>;