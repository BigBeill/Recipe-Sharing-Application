import { StaticTableGateway } from "../../tableGateway";
import { ConversionFactorSelectSchema } from "./conversionFactors.schema";
import { conversionFactorsTable } from "./conversionFactors.table";

export class ConversionFactorsTableGateway extends StaticTableGateway<
   typeof conversionFactorsTable,
   typeof ConversionFactorSelectSchema
> {
   protected readonly table = conversionFactorsTable;
   protected readonly selectSchema = ConversionFactorSelectSchema;
}