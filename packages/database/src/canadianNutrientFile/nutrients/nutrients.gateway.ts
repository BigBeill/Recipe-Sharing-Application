import { sql } from "drizzle-orm";
import { TableGateway } from "../../tableGateway";
import { nutrientSelectSchema } from "./nutrients.schema";
import { nutrientsTable } from "./nutrients.table";

export class NutrientsTableGateway extends TableGateway<
   typeof nutrientsTable,
   typeof nutrientSelectSchema
> {
   protected readonly table = nutrientsTable;
   protected readonly selectSchema = nutrientSelectSchema;
   protected readonly readAccessRule = () => { return sql`true`; }
}