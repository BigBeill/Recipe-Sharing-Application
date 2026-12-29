import { nutrientAmountsTable } from "./nutrientAmounts.table";
import { nutrientAmountSelectSchema } from "./nutrientAmounts.schema";
import { TableGateway } from "../../tableGateway";
import { sql } from "drizzle-orm";

export class NutrientAmountsTableGateway extends TableGateway<
   typeof nutrientAmountsTable,
   typeof nutrientAmountSelectSchema
>{
   protected readonly table = nutrientAmountsTable;
   protected readonly selectSchema = nutrientAmountSelectSchema;
   protected readonly readAccessRule = () => { return sql`true`; }
}