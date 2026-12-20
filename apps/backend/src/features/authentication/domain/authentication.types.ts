import { UserIdSchema } from "@recipe-sharing-application/database";
import { EmailSelectSchema, PasswordResetTokenInsertSchema, PasswordResetTokenSelectSchema, PasswordSelectSchema, RefreshTokenInsertSchema, RefreshTokenSelectSchema } from "@recipe-sharing-application/database/validation";
import z from "zod";

export const AuthenticationTokensSchema = z.object({
   accessToken: z.string(),
   refreshToken: z.string(),
}).brand<"AuthenticationTokens">();
export type AuthenticationTokensType = z.infer<typeof AuthenticationTokensSchema>;

export const AuthenticationResponseSchema = z.object({
   clientId: UserIdSchema,
   tokens: AuthenticationTokensSchema,
}).brand<"AuthenticationResponse">();
export type AuthenticationResponseType = z.infer<typeof AuthenticationResponseSchema>;

export const JwtPayloadSchema = z.object({
   clientId: UserIdSchema,
   issued: z.number().optional(),
   expires: z.number().optional(),
}).brand<"JwtPayload">();
export type JwtPayloadType = z.infer<typeof JwtPayloadSchema>;

export type PasswordResetTokenType = z.infer<typeof PasswordResetTokenSelectSchema>;
export type PasswordResetTokenDraft = z.infer<typeof PasswordResetTokenInsertSchema>;

export type RefreshTokenType = z.infer<typeof RefreshTokenSelectSchema>;
export type RefreshTokenDraft = z.infer<typeof RefreshTokenInsertSchema>;

export type PasswordHashType = z.infer<typeof PasswordSelectSchema>;
export type ValidatedEmailType = z.infer<typeof EmailSelectSchema>;