import { and, eq, inArray, or } from "drizzle-orm";
import { recipesTable } from "./recipes.table";
import { RecipeInsertSchema, RecipeSelectSchema, RecipeUpdateSchema } from "./recipes.schema";
import { AccessRule, AuthenticationType, InsertDefaultValuesRule, TableGatewayDynamic } from "../../tableGateway";
import { RecipeIngredientsTableGateway } from "../recipeIngredients/recipeIngredients.gateway";
import { ImageReferencesTableGateway } from "../imageReferences/imageReferences.gateway";

export class RecipesTableGateway extends TableGatewayDynamic<
   typeof recipesTable,
   typeof RecipeSelectSchema,
   typeof RecipeInsertSchema,
   typeof RecipeUpdateSchema
> {
   protected readonly table = recipesTable;

   private readonly imageReferenceTable;
   private readonly recipeIngredientsTable;

   constructor(authenticationObject: AuthenticationType) {
      super(authenticationObject);
      this.imageReferenceTable = new ImageReferencesTableGateway(authenticationObject);
      this.recipeIngredientsTable = new RecipeIngredientsTableGateway(authenticationObject);
   }

   protected readonly readAccessRule: AccessRule = async () => {
      const friendsIdList = await this.getFriendIdList();
      return or(
         eq(recipesTable.visibility, 'public'),
         and(eq(recipesTable.visibility, 'private'), inArray(recipesTable.ownerId, (friendsIdList))),
         and(),
      );
   }
   protected readonly writeAccessRule: AccessRule = () => {
      if (!this.clientId) { throw new Error("Not signed in"); }
      else { return eq(recipesTable.ownerId, this.clientId); }
   }
   protected readonly deleteAccessRule: AccessRule = () => {
      if(!this.clientId) { throw new Error('Not signed in'); }
      else { return eq(recipesTable.ownerId, this.clientId); }
   };

   protected readonly selectSchema = RecipeSelectSchema;
   protected readonly insertSchema = RecipeInsertSchema;
   protected readonly updateSchema = RecipeUpdateSchema;

   protected readonly insertDefaultValues: InsertDefaultValuesRule<typeof recipesTable> = () => {
      if (!this.clientId) { throw new Error("Not signed in"); }
      else { return { ownerId: this.clientId } }
   }
}