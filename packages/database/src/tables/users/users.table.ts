import { id, referenceId, timestamps } from '#src/columnHelper';
import { pgTable, varchar, text, AnyPgColumn } from 'drizzle-orm/pg-core';
import { imageReferencesTable } from '../imageReferences/imageReferences.table';
import { UserIdSchema } from './users.schema';
import { ImageReferenceIdSchema } from '../imageReferences/imageReferences.schema';

export const usersTable = pgTable('users', {
   id: id<typeof UserIdSchema>(),
   email: varchar({ length: 320 }).notNull().unique(),
   passwordHash: text().notNull(),
   name: varchar({ length: 256 }).notNull(),
   bio: varchar({ length: 512 }),
   imageReferenceId: referenceId<typeof ImageReferenceIdSchema>((): AnyPgColumn => imageReferencesTable.id).notNull(),
   ...timestamps,
});