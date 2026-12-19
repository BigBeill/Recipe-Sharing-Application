import { createSelectSchema, createInsertSchema, createUpdateSchema } from "drizzle-orm/zod"
import { recipesTable } from "../schemas"


export const RecipeSelectSchema = createSelectSchema(recipesTable).pick({
   id: true,
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibilities: true,
}).brand<"Recipe">();

export const RecipeInsertSchema = createInsertSchema(recipesTable).pick({
   ownerId: true,
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibilities: true,
}).brand<"RecipeInsert">();

export const RecipeUpdateSchema = createUpdateSchema(recipesTable).pick({
   title: true,
   description: true,
   imageReferenceId: true,
   instructionList: true,
   nutrition: true,
   visibilities: true,
}).partial().brand<"RecipeUpdate">();