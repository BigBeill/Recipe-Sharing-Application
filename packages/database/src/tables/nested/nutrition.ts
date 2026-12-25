import { z } from "zod";

export const NutritionSchema = z.object({
   calories: z.number().nonnegative(),
   fat: z.number().nonnegative(),
   cholesterol: z.number().nonnegative(),
   sodium: z.number().nonnegative(),
   potassium: z.number().nonnegative(),
   carbohydrates: z.number().nonnegative(),
   fibre: z.number().nonnegative(),
   sugar: z.number().nonnegative(),
   protein: z.number().nonnegative(),
});

export type NutritionType = z.infer<typeof NutritionSchema>;