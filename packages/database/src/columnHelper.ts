import { sql } from 'drizzle-orm'
import { AnyPgColumn, PgTable, timestamp, UpdateDeleteAction, uuid } from 'drizzle-orm/pg-core'

export const id = <T extends string = string>() => uuid().primaryKey().default(sql`uuidv7()`).$type<T>();
export const referenceId = <T extends string>(
   column: () => AnyPgColumn,
   actions?: { onDelete?: UpdateDeleteAction; onUpdate?: UpdateDeleteAction },
) => uuid().references(column, actions).$type<T>();

export const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}