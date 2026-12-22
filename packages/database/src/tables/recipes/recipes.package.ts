import { RepositoryPackageType } from "#src/repositoryTableFunctions";
import { and, eq, inArray, or } from "drizzle-orm";
import { recipesTable } from "./recipes.table";
import { RecipeInsertSchema, RecipeSelectSchema, RecipeUpdateSchema } from "./recipes.schema";

export const RecipesRepositoryPackage: RepositoryPackageType<typeof recipesTable> = {
   table: recipesTable,

   readAccess: async (access) => {
      return or(
         eq(recipesTable.visibility, 'public'),
         and(eq(recipesTable.visibility, 'private'), inArray(recipesTable.ownerId, (await access.friendIds))),
         and(),
      )
   },

   writeAccess: (access) => {
      if (!access.clientId) { throw new Error("Not signed in"); }
      else { return eq(recipesTable.ownerId, access.clientId); }
   },

   selectSchema: RecipeSelectSchema,
   insertSchema: RecipeInsertSchema,
   updateSchema: RecipeUpdateSchema,

   insertValues: (access) => {
      if (!access.clientId) { throw new Error("Not signed in"); }
      else { return { ownerId: access.clientId }; }
   },
}