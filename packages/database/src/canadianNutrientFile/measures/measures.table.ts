import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const measuresTable = pgTable('measures',{
   id: integer().notNull(),
   description: text().notNull(),
   descriptionF: text().notNull(),
});