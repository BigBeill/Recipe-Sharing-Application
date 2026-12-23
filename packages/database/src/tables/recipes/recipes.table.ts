import { AnyPgColumn, jsonb, pgEnum, pgTable, varchar } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../../columnHelper";
import { imageReferencesTable } from "../imageReferences/imageReferences.table";
import { type NutritionType } from "../nested/nutrition";
import { usersTable } from "../users/users.table";
import { UserIdType } from "../users/users.schema";
import { RecipeIdType } from "./recipes.schema";
import { ImageReferenceIdType } from "../imageReferences/imageReferences.schema";

export const recipeVisibilities = pgEnum('recipe_visibilities', ['public', 'private', 'personal'])

export const recipesTable = pgTable('recipes', {
   id: id<RecipeIdType>(),
   ownerId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   title: varchar({ length: 256 }).notNull(),
   description: varchar({ length: 1024 }).notNull(),
   imageReferenceId: referenceId<ImageReferenceIdType>((): AnyPgColumn => imageReferencesTable.id),
   instructionList: varchar({ length: 1024 }).array().notNull(),
   nutrition: jsonb().$type<NutritionType>(),
   visibility: recipeVisibilities().notNull().default('public'),
   ...timestamps,
});