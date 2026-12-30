import { pgTable, pgEnum, text, index, type AnyPgColumn } from 'drizzle-orm/pg-core';
import { id, referenceId, timestamps } from '../../columnHelper';
import { usersTable } from '../users/users.table';
import { ImageReferenceIdSchema } from './imageReferences.schema';
import { UserIdSchema } from '../users/users.schema';

export const ImageReferenceStatus = pgEnum('image_reference_status', ['pending', 'active', 'deleting'])

export const imageReferencesTable = pgTable('image_references', {
   id: id<typeof ImageReferenceIdSchema>(),
   key: text().notNull().unique(),
   ownerId: referenceId<typeof UserIdSchema>((): AnyPgColumn => usersTable.id).notNull(),
   status: ImageReferenceStatus().notNull().default('pending'),
   ...timestamps,
}, (t) => [
   index('image_references_status_created_at_idx').on(t.status, t.createdAt),
]);