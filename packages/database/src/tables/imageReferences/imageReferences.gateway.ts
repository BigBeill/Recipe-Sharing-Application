import { eq, sql } from "drizzle-orm";
import { imageReferencesTable } from "./imageReferences.table";
import { ImageReferenceInsertSchema, ImageReferenceSelectSchema, ImageReferenceUpdateSchema } from "./imageReferences.schema";
import { AccessRule, IncomingDataRule, TableGatewayDynamic } from "../../tableGateway";

export class ImageReferencesTableGateway extends TableGatewayDynamic<
   typeof imageReferencesTable,
   typeof ImageReferenceSelectSchema,
   typeof ImageReferenceInsertSchema,
   typeof ImageReferenceUpdateSchema
> {
   protected readonly table = imageReferencesTable;

   protected readonly readAccessRule: AccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule: AccessRule = () => {
      if(!this.clientId) { return sql`false`; } 
      else { return eq(imageReferencesTable.ownerId, this.clientId); }
   }
   protected readonly deleteAccessRule = () => { return sql`false`; }
   
   protected readonly selectSchema = ImageReferenceSelectSchema;
   protected readonly insertSchema = ImageReferenceInsertSchema;
   protected readonly updateSchema = ImageReferenceUpdateSchema;
   protected readonly resolvedSchema = ImageReferenceSelectSchema;

   protected readonly selectMiddleware = undefined;
   protected readonly insertMiddleware: IncomingDataRule<typeof imageReferencesTable, typeof ImageReferenceInsertSchema> = async (incomingSchema) => {
      return { ownerId: this.clientId }
   }
   protected readonly updateMiddleware = undefined;
}