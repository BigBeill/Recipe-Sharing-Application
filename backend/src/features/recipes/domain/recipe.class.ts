import type { Types } from "mongoose";
import type { ClassFields } from "../../../common/utils/classes";
import type { TypeImageReference } from "../../images/domain/images.types";
import { ClassRecipeIngredient } from "../../ingredients/domain/ingredient.class";
import type { TypeNutrition } from "./recipes.types";

export default class ClassRecipe {
   #brand = true;
   readonly _id: Types.ObjectId;
   readonly ownerId: Types.ObjectId;
   readonly title: string;
   readonly description: string;
   readonly signedImageUrl?: string;
   readonly ingredientList: ClassRecipeIngredient[];
   readonly instructionList: string[];
   readonly visibility: 'public' | 'private' | 'personal';
   readonly nutrition: TypeNutrition;

   constructor(data: ClassFields<ClassRecipe>) {
      this._id = data._id;
      this.ownerId = data.ownerId;
      this.title = data.title;
      this.description = data.description;
      this.signedImageUrl = data.signedImageUrl;
      this.ingredientList = data.ingredientList.map((ingredient) => { return new ClassRecipeIngredient(ingredient) });
      this.instructionList = data.instructionList;
      this.visibility = data.visibility;
      this.nutrition = data.nutrition;
   }
}
