import { MeasuresTable, NutrientAmountsTable, NutrientsTable } from "@recipe-sharing-application/database/canadianNutrientFile";
import type { TypePaginatedList } from "../../../common/domain/types.common";
import { AppErrorNotFound } from "../../../global/departingData/errorClasses";
import type { TypeNutrition } from "../../recipes/domain/recipes.types";
import { ClassIngredient } from "../domain/ingredient.class";
import type { TypeIngredientConversion, TypeIngredientGroup } from "../domain/ingredients.types";
import { breakupMeasureDescription, calculateTrueConversionFactorValue } from "./recipeIngredients.mapper";

interface SearchGroupParams {
   description?: string,
   skip?: number,
   limit?: number,
}

interface SearchIngredientParams {
   description?: string,
   food_group_id?: number;
   skip?: number,
   limit?: number,
}

export class IngredientsRepository {

   private readonly measuresTable = new MeasuresTable();
   private readonly nutrientAmountsTable = new NutrientAmountsTable();
   private readonly nutrientsTable = new NutrientsTable();



   async getBaseNutrition(ingredientId: number): Promise<TypeNutrition> {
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



   async getConversion(foodId: number, measureId: number): Promise<TypeIngredientConversion> {
      const measuresList = await this.measuresTable.get(measureId);

      // get the measure information from postgres
      const measureDescriptionList = await postgresConnection.query( 'SELECT description FROM measure WHERE _id = $1 LIMIT 1', [measure_id ] );
      if (!measureDescriptionList.rows[0]) { throw new AppErrorNotFound('measureDescription'); }
      const { number, string } = breakupMeasureDescription(measureDescriptionList.rows[0].description);
      if (string === 'g') { return { food_id, measure_id, value: 1, measure_description: 'g' }; } // if the unit is grams just return with a value of 1(everything is already measured in grams)

      // get the conversion factor information from postgres
      const conversionFactorValueList = await postgresConnection.query( 'SELECT value FROM conversion_factor WHERE food_id = $1 AND measure_id = $2 LIMIT 1', [ food_id, measure_id ] );
      if (!conversionFactorValueList.rows[0]) { throw new AppErrorNotFound('ingredients.repository.getConversion ran into and issue finding conversion_factor with food_id: ' + food_id + ' and measure_id: ' + measure_id); }
      
      return { food_id, measure_id, value: calculateTrueConversionFactorValue(conversionFactorValueList.rows[0].value, number), measure_description: string };
   }



   async getMeasureDescription(measure_id: number): Promise<string> {
      const measureDescriptionList = await postgresConnection.query('SELECT description FROM measure WHERE _id = $1 LIMIT 1', [ measure_id ]);
      if (!measureDescriptionList.rows[0]) { throw new AppErrorNotFound("ingredients.repository.getMeasureDescription could not find measure_id: " + measure_id) }
      return measureDescriptionList.rows[0].description;
   }



   async getIngredient (_id: number): Promise<ClassIngredient> {
      const { rows } = await postgresConnection.query('SELECT description FROM food WHERE _id = $1 LIMIT 1', [ _id ]);
      if (!rows[0]) { throw new AppErrorNotFound("ingredients.repository.getIngredient could not find _id: " + _id) }
      return new ClassIngredient({_id, description: rows[0].description })
   }



   async searchGroup ({ description, skip = 0, limit }: SearchGroupParams): Promise<TypePaginatedList<TypeIngredientGroup>> {
      const { list, count } = await postgresQueryBuilder<TypeIngredientGroup & { count: number }>('SELECT * FROM food_group', {
         where: [
            description && { column: 'description', operation: 'ILIKE', value: `%${description}%` },
         ].filter(Boolean) as { column: string; operation: string; value: string; }[],
         skip,
         limit,
         includeCount: true,
      });

      return { list, count: count!, firstItemIndex: skip };
   }



   async  searchIngredient ({ description, food_group_id, skip = 0, limit }: SearchIngredientParams): Promise<TypePaginatedList<ClassIngredient>> {
      const descriptionConditionList = (description?.trim().split(/\s+/) ?? []).filter(Boolean).map((entry) => {
         return { column: 'description', operation: 'ILIKE', value: `%${ entry }%` };
      });
      const { list, count } = await postgresQueryBuilder<ClassIngredient>('SELECT _id, description FROM food', { 
         where: [
            ...descriptionConditionList,
            ...(food_group_id ? [{ column: 'food_group_id', operation: '=', value: `${food_group_id}` }] : []),
         ],
         skip: skip,
         limit: limit,
         includeCount: true
      });
      return { list, count: count!, firstItemIndex: skip };
   }



   async searchConversionOption (food_id: number, { skip = 0, limit }: { skip?: number, limit?: number } ): Promise<TypePaginatedList<TypeIngredientConversion>> {

      // get a list of all possible conversionFactors from the conversion_factor table
      const { list: incompleteConversionFactorList, count } = await postgresQueryBuilder('SELECT food_id, measure_id, value FROM conversion_factor', {
         where: [
            { column: 'food_id', operation: '=', value: food_id.toString() }
         ],
         skip,
         limit,
         includeCount: true
      });

      // attach the measure_description field to each item inside conversionFactorList
      const conversionFactorListList = await Promise.all(incompleteConversionFactorList.map(async conversionFactor => {
         const { rows } = await postgresConnection.query('SELECT description FROM measure WHERE _id = $1 LIMIT 1', [ conversionFactor.measure_id ]);
         if (!rows[0]) { throw new AppErrorNotFound('ingredients.repository.searchConversionOptions ran into an issue finding measure with _id: ' + conversionFactor.measure_id); }
         const { number, string } = breakupMeasureDescription(rows[0].description);
         const value = calculateTrueConversionFactorValue(conversionFactor.value, number);
         return { ...conversionFactor, value, measure_description: string } as TypeIngredientConversion;
      }));

      return { list: conversionFactorListList, count: count!, firstItemIndex: skip};
   }



}