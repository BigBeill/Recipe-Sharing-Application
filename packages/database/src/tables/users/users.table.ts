import { id, referenceId, timestamps } from '#src/columnHelper';
import { ImageReferenceIdType, UserIdType } from '#src/ids.types';
import { pgTable, varchar, text, AnyPgColumn } from 'drizzle-orm/pg-core';
import { imageReferencesTable } from '../imageReferences/imageReferences.table';

export const usersTable = pgTable('users', {
   id: id<UserIdType>(),
   email: varchar({ length: 320 }).notNull().unique(),
   passwordHash: text().notNull(),
   name: varchar({ length: 256 }).notNull(),
   bio: varchar({ length: 512 }),
   imageReferenceId: referenceId<ImageReferenceIdType>((): AnyPgColumn => imageReferencesTable.id).notNull(),
   ...timestamps,
});