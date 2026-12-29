import { and, eq, inArray, or } from "drizzle-orm";
import { recipesTable } from "./recipes.table";
import { RecipeInsertSchema, RecipeResolvedSchema, RecipeSelectSchema, RecipeUpdateSchema } from "./recipes.schema";
import { AccessRule, AuthenticationType, IncomingDataRule, OutgoingDataRule, TableGatewayDynamic } from "../../tableGateway";
import { RecipeIngredientsTableGateway } from "../recipeIngredients/recipeIngredients.gateway";
import { ImageReferencesTableGateway } from "../imageReferences/imageReferences.gateway";

export class RecipesTableGateway extends TableGatewayDynamic<
   typeof recipesTable,
   typeof RecipeSelectSchema,
   typeof RecipeInsertSchema,
   typeof RecipeUpdateSchema,
   typeof RecipeResolvedSchema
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
   override readonly resolvedSchema = RecipeResolvedSchema;

   protected readonly selectMiddleware: OutgoingDataRule<typeof RecipeSelectSchema, typeof RecipeResolvedSchema> = async (recordList) => {
      return Promise.all(recordList.map(async (record) => { 
         return {
            ...record,
            imageReferenceId: undefined,
            imageReference: (record.imageReferenceId ? await this.imageReferenceTable.get(record.imageReferenceId) : undefined),
            ingredientList: (await this.recipeIngredientsTable.find({ where: (table, { eq }) => { return eq(table.recipeId, record.id); } }))
         }
      }));
   }
   protected readonly insertMiddleware: IncomingDataRule<typeof recipesTable, typeof RecipeInsertSchema> = async (incomingObject) => {
      if (!this.clientId) { throw new Error("Not signed in"); }
      else {
         incomingObject.ingredientList.map((ingredient) => { this.recipeIngredientsTable.insert(ingredient); });
         return {
            ...incomingObject,
            ownerId: this.clientId
         }
      }
   }
   protected readonly updateMiddleware: IncomingDataRule<typeof recipesTable, typeof RecipeUpdateSchema> = async (incomingObject) => {
      if (!this.clientId) { throw new Error('Not signed in'); }
      else {
         if (incomingObject.ingredientList) {
            this.recipeIngredientsTable.deleteMany({ 
               where: (table, {eq}) => {
                  return eq(table.recipeId, incomingObject.id);
               }
            })
      }
         return {
            ...incomingObject,
            ownerId: this.clientId
         } 
      }
   }
}