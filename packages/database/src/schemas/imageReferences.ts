import { pgTable, pgEnum, text, index, type AnyPgColumn } from 'drizzle-orm/pg-core'
import { usersTable } from './users'
import { id, referenceId, timestamps } from '../columnHelper'
import { ImageReferenceIdType, UserIdType } from '../ids.types';

export const ImageReferenceStatus = pgEnum('image_reference_status', ['pending', 'active', 'deleting'])

export const imageReferencesTable = pgTable('image_references', {
   id: id<ImageReferenceIdType>(),
   key: text().notNull().unique(),
   ownerId: referenceId<UserIdType>((): AnyPgColumn => usersTable.id).notNull(),
   status: ImageReferenceStatus().notNull().default('pending'),
   ...timestamps,
}, (t) => [
   index('image_references_status_created_at_idx').on(t.status, t.createdAt),
]);