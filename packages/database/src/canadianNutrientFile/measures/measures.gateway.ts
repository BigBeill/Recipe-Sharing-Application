import { StaticTableGateway } from "../../tableGateway";
import { measuresSelectSchema } from "./measures.schema";
import { measuresTable } from "./measures.table";

export class MeasuresTableGateway extends StaticTableGateway<
   typeof measuresTable,
   typeof measuresSelectSchema
> {
   protected table = measuresTable;
   protected selectSchema = measuresSelectSchema;
}