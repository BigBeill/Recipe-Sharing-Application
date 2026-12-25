import { z } from "zod";

export const RecipePortionSchema = {
   portionId: z.number().nonnegative(),
   amount: z.number().nonnegative(),
}

export type RecipePortionType = z.infer<typeof RecipePortionSchema>;