import { date, integer, pgTable, text } from "drizzle-orm/pg-core"

export const nutrientAmountsTable = pgTable('nutrient_amount_table', {
   foodId: integer(),
   nutrientId: integer(),
   value: integer(),
   standardError: text(),
   numberOfObservations: integer(),
   nutrientSourceId: integer(),
   dateOfEntry: date(),
});