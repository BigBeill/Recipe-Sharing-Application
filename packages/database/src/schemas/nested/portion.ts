import { z } from "zod";

export const RecipePortionObject = {
   portionId: z.number().nonnegative(),
   amount: z.number().nonnegative(),
}

export type RecipePortionType = z.infer<typeof RecipePortionObject>;