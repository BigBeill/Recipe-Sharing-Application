import { StaticTableGateway } from "../../tableGateway";
import { FoodGroupsSelectSchema } from "./foodGroups.schema";
import { FoodGroupTable } from "./foodGroups.table";

export class FoodGroupsTableGateway extends StaticTableGateway<
   typeof FoodGroupTable,
   typeof FoodGroupsSelectSchema
> {
   protected readonly table = FoodGroupTable;
   protected readonly selectSchema = FoodGroupsSelectSchema; 
}