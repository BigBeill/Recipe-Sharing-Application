import { AnyPgColumn, jsonb, pgEnum, pgTable, varchar } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../../columnHelper";
import { imageReferencesTable } from "../imageReferences/imageReferences.table";
import { type NutritionType } from "../nested/nutrition";
import { usersTable } from "../users/users.table";
import { RecipeIdSchema } from "./recipes.schema";
import { UserIdSchema } from "../users/users.schema";
import { ImageReferenceIdSchema } from "../imageReferences/imageReferences.schema";

export const recipeVisibilities = pgEnum('recipe_visibilities', ['public', 'private', 'personal'])

export const recipesTable = pgTable('recipes', {
   id: id<typeof RecipeIdSchema>(),
   ownerId: referenceId<typeof UserIdSchema>((): AnyPgColumn => usersTable.id).notNull(),
   title: varchar({ length: 256 }).notNull(),
   description: varchar({ length: 1024 }).notNull(),
   imageReferenceId: referenceId<typeof ImageReferenceIdSchema>((): AnyPgColumn => imageReferencesTable.id),
   instructionList: varchar({ length: 1024 }).array().notNull(),
   nutrition: jsonb().$type<NutritionType>(),
   visibility: recipeVisibilities().notNull().default('public'),
   ...timestamps,
});