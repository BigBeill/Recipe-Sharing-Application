import { integer, pgTable, text } from "drizzle-orm/pg-core";


export const nutrientsTable = pgTable('nutrients', {
   id: integer(),
   code: integer(),
   symbol: text(),
   unit: text(),
   description: text(),
   descriptionF: text(),
   tagName: text(),
   decimals: integer()
});