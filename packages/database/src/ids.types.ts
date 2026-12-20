import { z } from "zod";

export const IdSchema = z.uuidv7();

export const imageReferenceIdSchema = IdSchema.brand<"ImageReferenceId">();
export const PasswordResetTokenIdSchema = IdSchema.brand<"TokenId">();
export const RecipeIdSchema = IdSchema.brand<"RecipeId">();
export const RecipeIngredientIdSchema = IdSchema.brand<"IngredientId">();
export const RefreshTokenIdSchema = IdSchema.brand<"TokenId">();
export const UserIdSchema = IdSchema.brand<"UserId">();

export type ImageReferenceIdType = z.infer<typeof imageReferenceIdSchema>;
export type PasswordResetTokenIdType = z.infer<typeof PasswordResetTokenIdSchema>;
export type RecipeIdType = z.infer<typeof RecipeIdSchema>;
export type RecipeIngredientIdType = z.infer<typeof RecipeIngredientIdSchema>;
export type RefreshTokenIdType = z.infer<typeof RefreshTokenIdSchema>;
export type UserIdType = z.infer<typeof UserIdSchema>;