import { id, referenceId } from "#src/columnHelper";
import { RecipeIdType, RecipeIngredientIdType } from "#src/ids.types";
import { AnyPgColumn, index, jsonb, numeric, pgTable, varchar } from "drizzle-orm/pg-core";
import { recipesTable } from "../recipes/recipes.table";
import { RecipePortionType } from "../nested/portion";


export const recipeIngredientsTable = pgTable('recipe_ingredients', {
   id: id<RecipeIngredientIdType>(),
   ingredientId: numeric().notNull(),
   recipeId: referenceId<RecipeIdType>((): AnyPgColumn => recipesTable.id).notNull(),
   label: varchar({ length: 64 }),
   portion: jsonb().$type<RecipePortionType>()
}, 
(table) => [
   index("recipeIdIndex").on(table.recipeId),
]);