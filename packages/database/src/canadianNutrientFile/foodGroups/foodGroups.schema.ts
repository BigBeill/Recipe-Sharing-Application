import { selectSchemaFor } from "../../schemaHelper";
import { FoodGroupTable } from "./foodGroups.table";

export const FoodGroupsSelectSchema = selectSchemaFor(FoodGroupTable).pick({
   id: true,
   description: true,
});