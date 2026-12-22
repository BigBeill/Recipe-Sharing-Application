import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import { recipeIngredientsTable } from "./recipeIngredients.table";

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