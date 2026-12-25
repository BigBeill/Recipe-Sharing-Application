import { StaticTableGateway } from "../../tableGateway";
import { nutrientSelectSchema } from "./nutrients.schema";
import { nutrientsTable } from "./nutrients.table";

export class NutrientsTableGateway extends StaticTableGateway<
   typeof nutrientsTable,
   typeof nutrientSelectSchema
> {
   protected readonly table = nutrientsTable;
   protected readonly selectSchema = nutrientSelectSchema;
}