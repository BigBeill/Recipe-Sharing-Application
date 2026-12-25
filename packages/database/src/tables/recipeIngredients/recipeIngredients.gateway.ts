import { sql } from "drizzle-orm";
import { recipeIngredientsTable } from "./recipeIngredients.table";
import { RecipeIngredientInsertSchema, RecipeIngredientSelectSchema, RecipeIngredientUpdateSchema } from "./recipeIngredients.schema";
import TableGateway from "../../tableGateway";

export class RecipeIngredientsTableGateway extends TableGateway<
   typeof recipeIngredientsTable,
   typeof RecipeIngredientSelectSchema,
   typeof RecipeIngredientInsertSchema,
   typeof RecipeIngredientUpdateSchema
> {
   protected readonly table = recipeIngredientsTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule = undefined;
   protected readonly deleteAccessRule = undefined;

   protected readonly selectSchema = RecipeIngredientSelectSchema;
   protected readonly insertSchema = RecipeIngredientInsertSchema;
   protected readonly updateSchema = RecipeIngredientUpdateSchema;

   protected readonly insertValues = () => { return {}; }
}