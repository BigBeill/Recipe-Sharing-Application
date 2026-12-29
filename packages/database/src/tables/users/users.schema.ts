import { insertSchemaFor, selectSchemaFor, updateSchemaFor } from "#src/schemaHelper";
import z from "zod";
import { usersTable } from "./users.table";
import { IdSchema } from "#src/global.schemas";

export const UserIdSchema = IdSchema.brand<"UserId">();
export type UserIdType = z.infer<typeof UserIdSchema>;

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
   id: true,
   name: true,
   email: true,
   bio: true,
   imageReferenceId: true,
}).partial().required({
   id: true,
}).brand<"UserUpdate">();

export const PasswordUpdateSchema = updateSchemaFor(usersTable).pick({
   id: true,
   passwordHash: true,
}).partial().required({
   id: true,
}).brand<"PasswordHashUpdate">();

export const EmailUpdateSchema = updateSchemaFor(usersTable).pick({
   id: true,
   email: true,
}).brand<"EmailUpdate">().required({
   id: true,
}).brand<"emailUpdate">();

//! Schemas that return PII (never return to the frontend)
export const PasswordSelectSchema = selectSchemaFor(usersTable).pick({
   id: true,
   passwordHash: true,
}).brand<"PasswordHashSelect">();

export const EmailSelectSchema = selectSchemaFor(usersTable).pick({
   id: true,
   email: true,
}).brand<"EmailSelect">();