import { sql } from 'drizzle-orm'
import { AnyPgColumn, timestamp, UpdateDeleteAction, uuid } from 'drizzle-orm/pg-core'
import z from 'zod';

export const id = <T extends z.ZodType>() => uuid().primaryKey().default(sql`uuidv7()`).$type<z.infer<T>>();
export const referenceId = <T extends z.ZodType>(
   column: () => AnyPgColumn,
   actions?: { onDelete?: UpdateDeleteAction; onUpdate?: UpdateDeleteAction },
) => uuid().references(column, actions).$type<z.infer<T>>();

export const timestamps = {
   createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}