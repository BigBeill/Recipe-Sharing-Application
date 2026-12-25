import { selectSchemaFor } from "../../schemaHelper";
import { nutrientsTable } from "./nutrients.table";

export const nutrientSelectSchema = selectSchemaFor(nutrientsTable).pick({
   id: true,
   unit: true,
   description: true,
   decimals: true,
});