import { FoodSelectSchema } from "./foods.schema";
import { foodsTable } from "./foods.table";
import { StaticTableGateway } from "../../tableGateway";

export class FoodsTableGateway extends StaticTableGateway<
   typeof foodsTable,
   typeof FoodSelectSchema
> {
   protected readonly table = foodsTable
   protected readonly selectSchema = FoodSelectSchema;
}