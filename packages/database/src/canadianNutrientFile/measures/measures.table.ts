import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const measuresTable = pgTable('measures',{
   id: integer(),
   description: text(),
   descriptionF: text(),
});