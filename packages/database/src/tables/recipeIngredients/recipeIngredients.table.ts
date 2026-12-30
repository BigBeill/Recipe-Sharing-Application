import { id, referenceId } from "#src/columnHelper";
import { AnyPgColumn, index, jsonb, numeric, pgTable, varchar } from "drizzle-orm/pg-core";
import { recipesTable } from "../recipes/recipes.table";
import { RecipePortionType } from "../nested/portion";
import { RecipeIngredientIdSchema } from "./recipeIngredients.schema";
import { RecipeIdSchema } from "../recipes/recipes.schema";


export const recipeIngredientsTable = pgTable('recipe_ingredients', {
   id: id<typeof RecipeIngredientIdSchema>(),
   ingredientId: numeric().notNull(),
   recipeId: referenceId<typeof RecipeIdSchema>((): AnyPgColumn => recipesTable.id).notNull(),
   label: varchar({ length: 64 }),
   portion: jsonb().$type<RecipePortionType>()
}, 
(table) => [
   index("recipeIdIndex").on(table.recipeId),
]);