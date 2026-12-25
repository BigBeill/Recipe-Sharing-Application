import { selectSchemaFor } from "../../schemaHelper"
import { nutrientAmountsTable } from "./nutrientAmounts.table"

export const nutrientAmountSelectSchema = selectSchemaFor(nutrientAmountsTable).pick({
   foodId: true,
   nutrientId: true,
   value: true,
});