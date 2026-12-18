import { index, jsonb, numeric, pgTable, uuid, varchar } from "drizzle-orm/pg-core";
import { recipesTable } from "./recipes";
import { id } from "../columnHelper";
import { RecipePortionType } from "./nested/portion";


export const recipeIngredientsTable = pgTable('recipe_ingredients', {
   id: id(),
   ingredientId: numeric().notNull(),
   recipeId: uuid().notNull().references(() => recipesTable.id),
   label: varchar({ length: 64 }),
   portion: jsonb().$type<RecipePortionType>()
}, 
(table) => [
   index("recipeIdIndex").on(table.recipeId),
]);