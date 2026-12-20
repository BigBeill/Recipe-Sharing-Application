import { AnyPgColumn, index, jsonb, numeric, pgTable, varchar } from "drizzle-orm/pg-core";
import { recipesTable } from "./recipes";
import { id, referenceId } from "../columnHelper";
import { RecipePortionType } from "./nested/portion";
import { RecipeIdType, RecipeIngredientIdType } from "../ids.types";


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