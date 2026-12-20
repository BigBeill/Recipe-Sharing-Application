import { z } from "zod";
import { UserInsertSchema, UserSelectSchema } from "@recipe-sharing-application/database/validation";

export type UserType = z.infer<typeof UserSelectSchema>;
export type UserDraft = z.infer<typeof UserInsertSchema>;