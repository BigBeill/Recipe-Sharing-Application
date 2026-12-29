import { sql } from "drizzle-orm";
import { TableGateway } from "../../tableGateway";
import { ConversionFactorSelectSchema } from "./conversionFactors.schema";
import { conversionFactorsTable } from "./conversionFactors.table";

export class ConversionFactorsTableGateway extends TableGateway<
   typeof conversionFactorsTable,
   typeof ConversionFactorSelectSchema
> {
   protected readonly table = conversionFactorsTable;
   protected readonly selectSchema = ConversionFactorSelectSchema;
   protected readonly readAccessRule = () => { return sql`true`; }
}