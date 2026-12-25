import { selectSchemaFor } from "../../schemaHelper";
import { measuresTable } from "./measures.table";

export const measuresSelectSchema = selectSchemaFor(measuresTable).pick({
   id: true,
   description: true,
});