import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-orm/zod";
import { usersTable } from "../schemas/users";

export const UserSelectSchema = createSelectSchema(usersTable).pick({
   id: true,
   name: true,
   bio: true,
   imageReferenceId: true,
});

export const UserInsertSchema = createInsertSchema(usersTable).pick({
   name: true,
   email: true,
   passwordHash: true,
});

export const UserUpdateSchema = createUpdateSchema(usersTable).pick({
   name: true,
   email: true,
   bio: true,
   imageReferenceId: true,
}).partial();

export const PasswordUpdateSchema = createUpdateSchema(usersTable).pick({
   passwordHash: true,
});

//! Schemas that return PII (never return to the frontend)
export const PasswordSelectSchema = createSelectSchema(usersTable).pick({
   passwordHash: true,
});
export const EmailSelectSchema = createSelectSchema(usersTable).pick({
   email: true,
});