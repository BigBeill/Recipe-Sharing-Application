import type { IngredientsRepository } from "../infrastructure/ingredients.repository";
import type { TypeIngredientConversion, TypeIngredientGroup } from "../domain/ingredients.types";
import { NutritionCalculator } from "./ingredients.nutritionCalculator";
import type { TypeNutrition } from "../../recipes/domain/recipes.types";
import type { TypePaginatedList } from "../../../common/domain/types.common";
import { AppErrorNotFound } from "../../../global/departingData/errorClasses";
import type { RecordIngredient } from "../domain/ingredient.module";
import { ClassIngredient, ClassRecipeIngredient } from "../domain/ingredient.class";
import type { ClassFields } from "../../../common/utils/classes";

interface SearchGroupParams {
   description?: string,
   skip?: number,
   limit?: number,
}

interface SearchIngredientParams {
   description?: string,
   food_group_id?: number,
   skip?: number,
   limit?: number,
}

export class IngredientsService {
   private readonly repository: IngredientsRepository;
   private readonly nutrition: NutritionCalculator;

   constructor({ ingredientsRepository }: { ingredientsRepository: IngredientsRepository }) {
      this.repository = ingredientsRepository;
      this.nutrition = new NutritionCalculator({ ingredientsRepository });
   }



   async calculateNutrition(ingredient: ClassFields<ClassRecipeIngredient>): Promise<TypeNutrition> {
      return this.nutrition.calculate(ingredient);
   }



   async fromRecordList(recordList: RecordIngredient[]): Promise<ClassRecipeIngredient[]> {
      return Promise.all(recordList.map(async (record) => { return this.fromRecord(record); }));
   }



   async get(_id: number): Promise<ClassIngredient> {
      const ingredient = await this.repository.getIngredient(_id);
      if (!ingredient) { throw new AppErrorNotFound('ingredient'); }
      return ingredient;
   }



   async searchConversion(food_id: number, params: { skip?: number, limit?: number }): Promise<TypePaginatedList<TypeIngredientConversion>> {
      const { skip, limit } = params;
      const conversionList = await this.repository.searchConversionOption(food_id, { skip, limit });
      return conversionList;
   }



   async searchGroup(params: SearchGroupParams): Promise<TypePaginatedList<TypeIngredientGroup>> {
      const { description, skip, limit } = params;
      const groupList = await this.repository.searchGroup({ description, skip, limit });
      return groupList;
   }



   async searchIngredient(params: SearchIngredientParams): Promise<TypePaginatedList<ClassIngredient>> {
      const { description, food_group_id, skip, limit } = params;
      const ingredientList = await this.repository.searchIngredient({ description, food_group_id, skip, limit });
      return ingredientList;
   }



   //* ------ Private Functions ------
   
   private async fromRecord (record: RecordIngredient): Promise<ClassRecipeIngredient> {
      const [
         ingredient,
         measureDescription,
      ] = await Promise.all([
         this.repository.getIngredient(record._id),
         this.repository.getMeasureDescription(record.portion._id)
      ]);
      return new ClassRecipeIngredient({
         ...record,
         label: record.label ?? undefined,
         description: ingredient?.description,
         portion: {
            ...record.portion,
            description: measureDescription,
         }
      });
   }
}