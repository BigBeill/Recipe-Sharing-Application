import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-orm/zod";
import { usersTable } from "../schemas/users";

export const UserSelectSchema = createSelectSchema(usersTable).pick({
   id: true,
   name: true,
   bio: true,
   imageReferenceId: true,
}).brand<"User">();

export const UserInsertSchema = createInsertSchema(usersTable).pick({
   name: true,
   email: true,
   passwordHash: true,
}).brand<"UserInsert">();

export const UserUpdateSchema = createUpdateSchema(usersTable).pick({
   name: true,
   email: true,
   bio: true,
   imageReferenceId: true,
}).partial().brand<"UserUpdate">();

export const PasswordUpdateSchema = createUpdateSchema(usersTable).pick({
   passwordHash: true,
}).brand<"PasswordHashUpdate">();

//! Schemas that return PII (never return to the frontend)
export const PasswordSelectSchema = createSelectSchema(usersTable).pick({
   id: true,
   passwordHash: true,
}).brand<"PasswordHash">();

export const EmailSelectSchema = createSelectSchema(usersTable).pick({
   id: true,
   email: true,
}).brand<"Email">();