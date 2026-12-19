import { z } from "zod";
import { createSelectSchema, createInsertSchema, createUpdateSchema } from 'drizzle-orm/zod'

import { usersTable } from "@recipe-sharing-application/database/schemas";


export const UserSelectSchema = createSelectSchema(usersTable);
export const UserInsertSchema = createInsertSchema(usersTable);
export const UserUpdateSchema = createUpdateSchema(usersTable);

export type UserType = z.infer<typeof UserSelectSchema>;
export type UserDraft = z.infer<typeof UserInsertSchema>;