// db/schema/imageReferences.ts
import { pgTable, pgEnum, text, uuid, index, type AnyPgColumn } from 'drizzle-orm/pg-core'
import { usersTable } from './users'
import { id, timestamps } from '../columnHelper'

export const imageReferenceStatus = pgEnum('image_reference_status', ['pending', 'active', 'deleting'])

export const imageReferencesTable = pgTable('image_references', {
   id: id(),
   key: text().notNull().unique(),
   ownerId: uuid().notNull().references((): AnyPgColumn => usersTable.id),
   status: imageReferenceStatus().notNull().default('pending'),
   ...timestamps,
}, (t) => [
   index('image_references_status_created_at_idx').on(t.status, t.createdAt),
]);