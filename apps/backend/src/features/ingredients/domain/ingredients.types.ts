import { FoodGroupsSelectSchema, FoodSelectSchema } from "@recipe-sharing-application/database/canadianNutrientFile";
import z from "zod";

export type foodType = z.infer<typeof FoodSelectSchema>;
export type foodGroupType = z.infer<typeof FoodGroupsSelectSchema>

export interface IngredientConversionType {
   foodId: number
   measureId: number,
   measureDescription: string,
   value: number
}