import { and, eq, inArray, or } from "drizzle-orm";
import { recipesTable } from "./recipes.table";
import { RecipeInsertSchema, RecipeSelectSchema, RecipeUpdateSchema } from "./recipes.schema";
import tableGateway, { AccessRule, InsertValuesRule } from "../../tableGateway";

export default class recipesTableGateway extends tableGateway<typeof recipesTable> {
   protected readonly table = recipesTable;

   protected readonly readAccessRule: AccessRule = async (access) => {
      return or(
         eq(recipesTable.visibility, 'public'),
         and(eq(recipesTable.visibility, 'private'), inArray(recipesTable.ownerId, (await access.friendIds))),
         and(),
      );
   }
   protected readonly writeAccessRule: AccessRule = (access) => {
      if (!access.clientId) { throw new Error("Not signed in"); }
      else { return eq(recipesTable.ownerId, access.clientId); }
   }
   protected readonly deleteAccessRule = undefined;

   protected readonly selectSchema = RecipeSelectSchema;
   protected readonly insertSchema = RecipeInsertSchema;
   protected readonly updateSchema = RecipeUpdateSchema;

   protected readonly insertValues: InsertValuesRule<typeof recipesTable> = (clientId) => {
      if (!clientId) { throw new Error("Not signed in"); }
      else { return { ownerId: clientId } }
   }
}