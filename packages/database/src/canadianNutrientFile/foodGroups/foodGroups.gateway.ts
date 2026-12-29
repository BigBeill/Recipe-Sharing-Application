import { sql } from "drizzle-orm";
import { TableGateway } from "../../tableGateway";
import { FoodGroupsSelectSchema } from "./foodGroups.schema";
import { FoodGroupTable } from "./foodGroups.table";

export class FoodGroupsTableGateway extends TableGateway<
   typeof FoodGroupTable,
   typeof FoodGroupsSelectSchema
> {
   protected readonly table = FoodGroupTable;
   protected readonly selectSchema = FoodGroupsSelectSchema; 
   protected readonly readAccessRule = () => { return sql`true`; }
}