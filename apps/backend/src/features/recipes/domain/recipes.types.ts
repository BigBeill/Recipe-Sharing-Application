import type { ClassFields } from "../../../common/utils/classes";
import type { TypeImageReference } from "../../images/domain/images.types";
import type ClassRecipe from "./recipe.class";

export type TypeUnsavedRecipe = 
Omit<ClassFields<ClassRecipe>,
   | '_id'
   | 'ownerId'
   | 'signedImageUrl'
> & {
   imageReference?: TypeImageReference;
}

export type TypeNutrition = {
   calories: number;
   fat: number;
   cholesterol: number;
   sodium: number;
   potassium: number;
   carbohydrates: number;
   fibre: number;
   sugar: number;
   protein: number;
}