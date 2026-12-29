import { sql } from "drizzle-orm";
import { recipeIngredientsTable } from "./recipeIngredients.table";
import { RecipeIngredientInsertSchema, RecipeIngredientSelectSchema } from "./recipeIngredients.schema";
import { IncomingDataRule, OutgoingDataRule, TableGatewayDynamic } from "../../tableGateway";

export class RecipeIngredientsTableGateway extends TableGatewayDynamic<
   typeof recipeIngredientsTable,
   typeof RecipeIngredientSelectSchema,
   typeof RecipeIngredientInsertSchema,
   never
> {
   protected readonly table = recipeIngredientsTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule = () => { return sql`true`; };
   protected readonly deleteAccessRule = () => { return sql`true` };

   protected readonly selectSchema = RecipeIngredientSelectSchema;
   protected readonly insertSchema = RecipeIngredientInsertSchema;
   protected readonly updateSchema = undefined;

   protected readonly selectMiddleware: OutgoingDataRule<typeof RecipeIngredientSelectSchema, typeof RecipeIngredientSelectSchema> = async (recordList) => { 
      return recordList.map((record) => { return RecipeIngredientSelectSchema.parse(record); });
   }
   protected readonly insertMiddleware: IncomingDataRule<typeof recipeIngredientsTable, typeof RecipeIngredientInsertSchema> = async (incomingObject) => {
      return incomingObject;
   }
   protected readonly updateMiddleware: undefined;
}