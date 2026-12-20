import { recipesTable } from "../schemas"
import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "../schemaHelper";


export const RecipeSelectSchema = selectSchemaFor(recipesTable).pick({
   id: true,
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibilities: true,
}).brand<"Recipe">();

export const RecipeInsertSchema = insertSchemaFor(recipesTable).pick({
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibilities: true,
}).brand<"RecipeInsert">();

export const RecipeUpdateSchema = updateSchemaFor(recipesTable).pick({
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibilities: true,
}).partial().brand<"RecipeUpdate">();