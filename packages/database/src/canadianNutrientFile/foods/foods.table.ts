import { text, integer, pgTable, date } from "drizzle-orm/pg-core";

export const foodsTable = pgTable('foods', {
   id: integer(),
   code: integer(),
   foodGroupId: integer(),
   foodSourceId: integer(),
   description: text(),
   descriptionF: text(),
   dateOfEntry: date(),
   dateOfPublication: date(),
   countryCode: integer(),
   scientificName: text(),
});