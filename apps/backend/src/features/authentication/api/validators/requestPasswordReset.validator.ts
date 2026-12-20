import z from "zod";

export const RequestPasswordResetApiBodySchema = z.strictObject({
   email: z.string(),
});