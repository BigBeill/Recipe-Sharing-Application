import { eq, sql } from "drizzle-orm";
import { imageReferencesTable } from "./imageReferences.table";
import { ImageReferenceInsertSchema, ImageReferenceSelectSchema, ImageReferenceUpdateSchema } from "./imageReferences.schema";
import tableGateway, { AccessRule, InsertValuesRule } from "../../tableGateway";


export default class imageReferencesTableGateway extends tableGateway<typeof imageReferencesTable> {
   protected readonly table = imageReferencesTable;

   protected readonly readAccessRule: AccessRule = () => { return sql`true`; };
   protected readonly writeAccessRule: AccessRule = (access) => {
      if(!access.clientId) { return sql`false`; } 
      else { return eq(imageReferencesTable.ownerId, access.clientId); }
   };
   protected readonly deleteAccessRule = undefined;
   
   protected readonly selectSchema = ImageReferenceSelectSchema;
   protected readonly insertSchema = ImageReferenceInsertSchema;
   protected readonly updateSchema = ImageReferenceUpdateSchema;

   protected readonly insertValues: InsertValuesRule<typeof imageReferencesTable> = (clientId) => {
      if (!clientId) { throw new Error("Not signed in"); }
      else { return { ownerId: clientId } };
   }
}