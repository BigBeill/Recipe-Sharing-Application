import { pgTable, uuid, varchar, text } from 'drizzle-orm/pg-core';
import { imageReferencesTable } from './imageReferences';
import { id, timestamps } from '../columnHelper';

export const usersTable = pgTable('users', {
   id: id(),
   email: varchar({ length: 320 }).notNull().unique(),
   passwordHash: text().notNull(),
   name: varchar({ length: 256 }).notNull(),
   bio: varchar({ length: 512 }),
   imageReferenceId: uuid().references(() => imageReferencesTable.id),
   ...timestamps,
});