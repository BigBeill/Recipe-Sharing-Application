import { date, integer, pgTable } from "drizzle-orm/pg-core";

export const conversionFactorsTable = pgTable('conversion_factor', {
   foodId: integer().notNull(),
   measureId: integer().notNull(),
   value: integer().notNull(),
   dateOfEntry: date(),
})