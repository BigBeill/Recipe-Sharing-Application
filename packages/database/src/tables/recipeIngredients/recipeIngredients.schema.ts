import { insertSchemaFor, selectSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { IdSchema } from "../../global.schemas";
import { recipeIngredientsTable } from "./recipeIngredients.table";

export const RecipeIngredientIdSchema = IdSchema.brand<"IngredientId">();

export const RecipeIngredientSelectSchema = selectSchemaFor(recipeIngredientsTable).pick({
   id: true,
   ingredientId: true,
   recipeId: true,
   label: true,
   portion: true,
}).brand<"RecipeIngredientSelect">();

export const RecipeIngredientInsertSchema = insertSchemaFor(recipeIngredientsTable).pick({
   ingredientId: true,
   recipeId: true,
   label: true,
   portion: true,
}).brand<"RecipeIngredientInsert">();