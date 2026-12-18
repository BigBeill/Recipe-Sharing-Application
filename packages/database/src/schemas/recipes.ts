import { jsonb, pgEnum, pgTable, uuid, varchar } from "drizzle-orm/pg-core";
import { id, timestamps } from "../columnHelper";
import { usersTable } from "./users";
import { imageReferencesTable } from "./imageReferences";
import { type NutritionType } from "./nested/nutrition";

export const recipeVisibilities = pgEnum('recipe_visibilities', ['public', 'private', 'personal'])

export const recipesTable = pgTable('recipes', {
   id: id(),
   ownerId: uuid().notNull().references(() => usersTable.id),
   title: varchar({ length: 256 }).notNull(),
   description: varchar({ length: 1024 }).notNull(),
   imageReferenceId: uuid().notNull().references(() => imageReferencesTable.id),
   instructionList: varchar({ length: 1024 }).array().notNull(),
   nutrition: jsonb().$type<NutritionType>(),
   visibilities: recipeVisibilities().notNull().default('public'),
   ...timestamps,
});