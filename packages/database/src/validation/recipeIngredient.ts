import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-orm/zod";
import { recipeIngredientsTable } from "../schemas";

export const RecipeIngredientSelectSchema = createSelectSchema(recipeIngredientsTable).pick({
   id: true,
   ingredientId: true,
   recipeId: true,
   label: true,
   portion: true,
}).brand<"RecipeIngredient">();

export const RecipeIngredientInsertSchema = createInsertSchema(recipeIngredientsTable).pick({
   ingredientId: true,
   recipeId: true,
   label: true,
   portion: true,
}).brand<"RecipeIngredientInsert">();

export const RecipeIngredientUpdateSchema = createUpdateSchema(recipeIngredientsTable).pick({
   ingredientId: true,
   label: true,
   portion: true,
}).partial().brand<"RecipeIngredientUpdate">();