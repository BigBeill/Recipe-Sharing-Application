import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import { recipesTable } from "./recipes.table";
import { IdSchema } from "../../global.schemas";

export const RecipeIdSchema = IdSchema.brand<"RecipeId">();

export const RecipeSelectSchema = selectSchemaFor(recipesTable).pick({
   id: true,
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibility: true,
}).brand<"RecipeSelect">();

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
   id: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibility: true,
}).partial().brand<"RecipeUpdate">();