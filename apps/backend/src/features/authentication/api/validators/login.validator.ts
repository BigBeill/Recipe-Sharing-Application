import z from "zod";

export const LoginApiBodySchema = z.strictObject({
   name: z.string(),
   password: z.string(),
   rememberMe: z.boolean(),
});