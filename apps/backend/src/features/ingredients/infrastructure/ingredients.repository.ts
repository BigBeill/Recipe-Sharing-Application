import { ConversionFactorsTable, FoodGroupsTable, FoodsTable, MeasuresTable, NutrientAmountsTable, NutrientsTable } from "@recipe-sharing-application/database/canadianNutrientFile";
import { AppErrorNotFound } from "../../../global/departingData/errorClasses";
import type { foodGroupType, foodType, IngredientConversionType } from "../domain/ingredients.types";
import { breakupMeasureDescription, calculateTrueConversionFactorValue } from "./recipeIngredients.mapper";
import { PaginatedListType } from "@recipe-sharing-application/database";
import { NutritionType } from "@recipe-sharing-application/database/tables";

interface SearchGroupParams {
   description?: string,
   skip?: number,
   limit?: number,
}

interface SearchIngredientParams {
   description?: string,
   foodGroupId?: number;
   skip?: number,
   limit?: number,
}

export class IngredientsRepository {

   private readonly conversionFactorTable = new ConversionFactorsTable();
   private readonly foodGroupsTable = new FoodGroupsTable();
   private readonly foodsTable = new FoodsTable();
   private readonly measuresTable = new MeasuresTable();
   private readonly nutrientAmountsTable = new NutrientAmountsTable();
   private readonly nutrientsTable = new NutrientsTable();



   async getBaseNutrition(ingredientId: number): Promise<NutritionType> {
      const nutrientList = await this.nutrientAmountsTable.find({ 
         where:  (table, { and, eq, or }) => {
            return and(
               eq(table.foodId, ingredientId),
               or(
                  eq(table.nutrientId, 203),
                  eq(table.nutrientId, 204),
                  eq(table.nutrientId, 205),
                  eq(table.nutrientId, 208),
                  eq(table.nutrientId, 269),
                  eq(table.nutrientId, 291),
                  eq(table.nutrientId, 306),
                  eq(table.nutrientId, 307),
                  eq(table.nutrientId, 601),
               )
            )
         }
      });

      //? make sure all nutrientRows have been found, if any are missing set them to 0
      if (!nutrientList[0] || nutrientList[0].nutrientId != 203) { nutrientList.splice(0, 0, { nutrientId: 203, value: 0, foodId: ingredientId } ); }
      if (!nutrientList[1] || nutrientList[1].nutrientId != 204) nutrientList.splice(1, 0, { nutrientId: 204, value: 0, foodId: ingredientId } );
      if (!nutrientList[2] || nutrientList[2].nutrientId != 205) nutrientList.splice(2, 0, { nutrientId: 205, value: 0, foodId: ingredientId } );
      if (!nutrientList[3] || nutrientList[3].nutrientId != 208) nutrientList.splice(3, 0, { nutrientId: 208, value: 0, foodId: ingredientId } );
      if (!nutrientList[4] || nutrientList[4].nutrientId != 269) nutrientList.splice(4, 0, { nutrientId: 269, value: 0, foodId: ingredientId } );
      if (!nutrientList[5] || nutrientList[5].nutrientId != 291) nutrientList.splice(5, 0, { nutrientId: 291, value: 0, foodId: ingredientId } );
      if (!nutrientList[6] || nutrientList[6].nutrientId != 306) nutrientList.splice(6, 0, { nutrientId: 306, value: 0, foodId: ingredientId } );
      if (!nutrientList[7] || nutrientList[7].nutrientId != 307) nutrientList.splice(7, 0, { nutrientId: 307, value: 0, foodId: ingredientId } );
      if (!nutrientList[8]) nutrientList.splice(8, 0, { nutrientId: 601, value: 0, foodId: ingredientId } );

      // convert each nutrient from 100 grams to 1 gram
      for (const nutrient of nutrientList) { nutrient.value = nutrient.value ?? 0 / 100; }

      return {
         calories: Number(nutrientList[3]!.value),
         fat: Number(nutrientList[1]!.value),
         cholesterol: Number(nutrientList[8]!.value),
         sodium: Number(nutrientList[7]!.value),
         potassium: Number(nutrientList[6]!.value),
         carbohydrates: Number(nutrientList[2]!.value),
         fibre: Number(nutrientList[5]!.value),
         sugar: Number(nutrientList[4]!.value),
         protein: Number(nutrientList[0]!.value),
      }
   }



   async getConversion(foodId: number, measureId: number): Promise<IngredientConversionType> {
      const measure = await this.measuresTable.get(measureId);
      const { number: measureDescriptionNumber, string: measureDescriptionString } = breakupMeasureDescription(measure.description);
      if (measureDescriptionString === 'g') { return { foodId, measureId, value: 1, measureDescription: 'g' }; } //? if the unit is grams just return with a value of 1(everything is already measured in grams)

      //* get the conversion factor information from postgres
      const conversionFactorList = await this.conversionFactorTable.find({
         where: (table, { and, eq }) => {
            return and(
               eq(table.foodId, foodId),
               eq(table.measureId, measureId),
            )
         }
      });
      if (conversionFactorList.length == 0) { throw new AppErrorNotFound('ingredients.repository.getConversion ran into and issue finding conversion_factor with food_id: ' + foodId + ' and measure_id: ' + measureId); }
      
      return { 
         foodId, 
         measureId, 
         value: calculateTrueConversionFactorValue(conversionFactorList[0].value,  measureDescriptionNumber), 
         measureDescription: measureDescriptionString };
   }



   async getMeasureDescription(measureId: number): Promise<string> {
      const measure = await this.measuresTable.get(measureId);
      return measure.description;
   }



   async getIngredient (foodId: number): Promise<foodType> {
      const food = await this.foodsTable.get(foodId);
      return food;
   }


   
   async searchFoodGroup ({ description, skip = 0, limit }: SearchGroupParams): Promise<PaginatedListType<foodGroupType>> {
      const foodGroupPaginatedList = this.foodGroupsTable.find({
         where: (table, { ilike }) => {  
            if (description !== undefined) { ilike(table.description, description) }
         },
         offset: skip,
         limit,
         includeCount: true,
      });
      return foodGroupPaginatedList;
   }



   async  searchFood ({ description, foodGroupId, skip = 0, limit }: SearchIngredientParams): Promise<PaginatedListType<foodType>> {
      const descriptionList = (description?.trim().split(/\s+/) ?? []).filter(Boolean)
      const foodPaginatedList = await this.foodsTable.find({
         where: (table, { and, ilike, eq }) => {
            const conditionList = descriptionList.map((descriptionSegment) => {  return ilike(table.description, descriptionSegment); });
            return and(
               foodGroupId ? eq(table.foodGroupId, foodGroupId) : undefined,
               ...conditionList
            );
         },
         offset: skip,
         limit,
         includeCount: true,
      });
      return foodPaginatedList;
   }



   async searchConversionOption (foodId: number, { skip = 0, limit }: { skip?: number, limit?: number } ): Promise<PaginatedListType<IngredientConversionType>> {
      const conversionFactorList = await this.conversionFactorTable.find({
         where: (table, { eq }) => { return eq(table.foodId, foodId) },
         offset: skip,
         limit,
         includeCount: true,
      });
      const ingredientConversionList = await Promise.all(conversionFactorList.itemList.map(async (conversionFactor) => {
         const [measure] = await this.measuresTable.find({
            where: (table, { eq }) => { return eq(table.id, conversionFactor.measureId) },
            limit: 1
         });
         if(!measure) { throw new AppErrorNotFound(`could not find measure with id: ${ conversionFactor.measureId }`); }
         const { number: measureNumber, string: measureString } = breakupMeasureDescription(measure.description);
         const value = calculateTrueConversionFactorValue(conversionFactor.value, measureNumber);
         return { ...conversionFactor, value, measureDescription: measureString }
      }));
      return { ...conversionFactorList, itemList: ingredientConversionList };
   }



}