import { sql } from "drizzle-orm";
import { TableGateway } from "../../tableGateway";
import { measuresSelectSchema } from "./measures.schema";
import { measuresTable } from "./measures.table";

export class MeasuresTableGateway extends TableGateway<
   typeof measuresTable,
   typeof measuresSelectSchema
> {
   protected readonly table = measuresTable;
   protected readonly selectSchema = measuresSelectSchema;
   protected readonly readAccessRule = () => { return sql`true`; }
}