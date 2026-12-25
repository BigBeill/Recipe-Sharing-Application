import { StaticTableGateway } from "../../tableGateway";
import { nutrientAmountsTable } from "./nutrientAmounts.table";
import { nutrientAmountSelectSchema } from "./nutrientAmounts.schema";

export class NutrientAmountsTableGateway extends StaticTableGateway<
   typeof nutrientAmountsTable,
   typeof nutrientAmountSelectSchema
>{
   protected readonly table = nutrientAmountsTable;
   protected readonly selectSchema = nutrientAmountSelectSchema;
}