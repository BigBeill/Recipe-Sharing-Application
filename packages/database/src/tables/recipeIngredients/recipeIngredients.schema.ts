import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { IdSchema } from "../../global.schemas";
import { recipeIngredientsTable } from "./recipeIngredients.table";

export const RecipeIngredientIdSchema = IdSchema.brand<"IngredientId">();
export type RecipeIngredientIdType = z.infer<typeof RecipeIngredientIdSchema>;

export const RecipeIngredientSelectSchema = selectSchemaFor(recipeIngredientsTable).pick({
   id: true,
   ingredientId: true,
   recipeId: true,
   label: true,
   portion: true,
}).brand<"RecipeIngredient">();

export const RecipeIngredientInsertSchema = insertSchemaFor(recipeIngredientsTable).pick({
   ingredientId: true,
   recipeId: true,
   label: true,
   portion: true,
}).brand<"RecipeIngredientInsert">();

export const RecipeIngredientUpdateSchema = updateSchemaFor(recipeIngredientsTable).pick({
   ingredientId: true,
   label: true,
   portion: true,
}).partial().brand<"RecipeIngredientUpdate">();