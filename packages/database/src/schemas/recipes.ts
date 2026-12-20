import { AnyPgColumn, jsonb, pgEnum, pgTable, varchar } from "drizzle-orm/pg-core";
import { id, referenceId, timestamps } from "../columnHelper";
import { usersTable } from "./users";
import { imageReferencesTable } from "./imageReferences";
import { type NutritionType } from "./nested/nutrition";
import { ImageReferenceIdType, RecipeIdType, UserIdType } from "../ids.types";

export const recipeVisibilities = pgEnum('recipe_visibilities', ['public', 'private', 'personal'])

export const recipesTable = pgTable('recipes', {
   id: id<RecipeIdType>(),
   ownerId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   title: varchar({ length: 256 }).notNull(),
   description: varchar({ length: 1024 }).notNull(),
   imageReferenceId: referenceId<ImageReferenceIdType>((): AnyPgColumn => imageReferencesTable.id),
   instructionList: varchar({ length: 1024 }).array().notNull(),
   nutrition: jsonb().$type<NutritionType>(),
   visibilities: recipeVisibilities().notNull().default('public'),
   ...timestamps,
});