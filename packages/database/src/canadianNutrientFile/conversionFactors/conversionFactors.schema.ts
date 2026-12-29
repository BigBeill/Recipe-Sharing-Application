import { selectSchemaFor } from "../../schemaHelper";
import { conversionFactorsTable } from "./conversionFactors.table";

export const ConversionFactorSelectSchema = selectSchemaFor(conversionFactorsTable).pick({
   foodId: true,
   measureId: true,
   value: true,
});