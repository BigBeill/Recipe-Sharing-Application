import { usersTable } from "../schemas/users";
import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "../schemaHelper";

export const UserSelectSchema = selectSchemaFor(usersTable).pick({
   id: true,
   name: true,
   bio: true,
   imageReferenceId: true,
}).brand<"User">();

export const UserInsertSchema = insertSchemaFor(usersTable).pick({
   name: true,
   email: true,
   passwordHash: true,
}).brand<"UserInsert">();

export const UserUpdateSchema = updateSchemaFor(usersTable).pick({
   name: true,
   email: true,
   bio: true,
   imageReferenceId: true,
}).partial().brand<"UserUpdate">();

export const PasswordUpdateSchema = updateSchemaFor(usersTable).pick({
   passwordHash: true,
}).brand<"PasswordHashUpdate">();

//! Schemas that return PII (never return to the frontend)
export const PasswordSelectSchema = selectSchemaFor(usersTable).pick({
   id: true,
   passwordHash: true,
}).brand<"PasswordHash">();

export const EmailSelectSchema = selectSchemaFor(usersTable).pick({
   id: true,
   email: true,
}).brand<"Email">();