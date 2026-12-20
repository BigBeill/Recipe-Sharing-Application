import z from "zod";

export const ResetPasswordApiBodySchema = z.strictObject({
   password: z.string(),
   token: z.string(),
});