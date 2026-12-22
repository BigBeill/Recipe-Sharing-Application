import { RepositoryPackageType } from "#src/repositoryTableFunctions";
import { sql } from "drizzle-orm";
import { recipeIngredientsTable } from "./recipeIngredients.table";
import { RecipeIngredientInsertSchema, RecipeIngredientSelectSchema, RecipeIngredientUpdateSchema } from "./recipeIngredients.schema";

export const recipeIngredientsRepositoryPackage: RepositoryPackageType<typeof recipeIngredientsTable> = {
   table: recipeIngredientsTable,

   readAccess: () => { return sql`true`; },

   selectSchema: RecipeIngredientSelectSchema,
   insertSchema: RecipeIngredientInsertSchema,
   updateSchema: RecipeIngredientUpdateSchema,

   insertValues: () => { return {}; },
}