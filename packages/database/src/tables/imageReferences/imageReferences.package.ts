import { RepositoryPackageType } from "#src/repositoryTableFunctions";
import { eq, sql } from "drizzle-orm";
import { imageReferencesTable } from "./imageReferences.table";
import { ImageReferenceInsertSchema, ImageReferenceSelectSchema, ImageReferenceUpdateSchema } from "./imageReferences.schema";

export const imageReferencesRepositoryPackage: RepositoryPackageType<typeof imageReferencesTable> = {
   table: imageReferencesTable,

   readAccess: () => { return sql`true`; },
   writeAccess: (access) => { 
      if(!access.clientId) { return sql`false`; } 
      else { return eq(imageReferencesTable.ownerId, access.clientId); }
   },

   selectSchema: ImageReferenceSelectSchema,
   insertSchema: ImageReferenceInsertSchema,
   updateSchema: ImageReferenceUpdateSchema,

   insertValues: (access) => {
      if (!access.clientId) { throw new Error("Not signed in"); }
      else { return { ownerId: access.clientId } };
   }
}