import { selectSchemaFor } from "../../schemaHelper";
import { foodsTable } from "./foods.table";

export const FoodSelectSchema = selectSchemaFor(foodsTable).pick({
   id: true,
   foodGroupId: true,
   description: true,
});