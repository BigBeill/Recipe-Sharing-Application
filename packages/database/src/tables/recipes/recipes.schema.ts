import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import { recipesTable } from "./recipes.table";

export const RecipeSelectSchema = selectSchemaFor(recipesTable).pick({
   id: true,
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibility: true,
}).brand<"Recipe">();

export const RecipeInsertSchema = insertSchemaFor(recipesTable).pick({
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibility: true,
}).brand<"RecipeInsert">();

export const RecipeUpdateSchema = updateSchemaFor(recipesTable).pick({
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibility: true,
}).partial().brand<"RecipeUpdate">();