import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const FoodGroupTable = pgTable('food_group', {
   id: integer().notNull(),
   code: integer(),
   description: text().notNull(),
   descriptionF: text(),
})