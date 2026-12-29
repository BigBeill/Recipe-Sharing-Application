import { sql } from "drizzle-orm";
import { TableGateway } from "../../tableGateway";
import { FoodSelectSchema } from "./foods.schema";
import { foodsTable } from "./foods.table";

export class FoodsTableGateway extends TableGateway<
   typeof foodsTable,
   typeof FoodSelectSchema
> {
   protected readonly table = foodsTable
   protected readonly selectSchema = FoodSelectSchema;
   protected readonly readAccessRule = () => { return sql`true`; }
}