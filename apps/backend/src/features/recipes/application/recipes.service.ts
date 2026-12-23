import type { RecipesRepository } from "../infrastructure/recipes.repository";
import type { IngredientsService } from "../../ingredients/application/ingredients.service";
import type { TypeNutrition, TypeUnsavedRecipe } from "../domain/recipes.types";
import type { ImagesService } from "../../images/application/images.service";
import type { Types } from "mongoose";
import type { RecordRecipe } from "../domain/recipe.schema";
import type { TypePaginatedList } from "../../../common/domain/types.common";
import type { AuthorizationService, ReauthenticationProof } from "../../authorization/authorization.service";
import { AccessControlled } from "../../authorization/decorators/ProtectedRepositoryDatabaseFunctions";
import { Reauthenticate } from "../../authorization/decorators/Reauthenticate";
import type { ClassRecipeIngredient } from "../../ingredients/domain/ingredient.class";
import type { ClassFields } from "../../../common/utils/classes";
import ClassRecipe from "../domain/recipe.class";

interface GetRecipeListParams { 
   title?: string,
   ownerIdList?: Types.ObjectId[],
   ingredientIdList?: number[],
   visibilityList?: ('public' | 'private' | 'personal')[],
   includeCount?: boolean,
   skip?: number,
   limit?: number,
}

export class RecipesService extends AccessControlled { 
   private readonly repository: RecipesRepository;
   private readonly imagesService: ImagesService;
   private readonly ingredientsService: IngredientsService;

   constructor({ authorizationService, recipesRepository, imagesService, ingredientsService }: {
      authorizationService: AuthorizationService,
      recipesRepository: RecipesRepository, 
      imagesService: ImagesService, 
      ingredientsService: IngredientsService,
   }) {
      super({ authorizationService });
      this.repository = recipesRepository;
      this.imagesService = imagesService;
      this.ingredientsService = ingredientsService;
   }



   async calculateNutrition(ingredientList: ClassFields<ClassRecipeIngredient>[]): Promise<TypeNutrition> {
      return (await Promise.all(ingredientList.map((ingredient) => { 
         return this.ingredientsService.calculateNutrition(ingredient) 
      })))
      .reduce(
         (accumulator, nutrition) => {
            for (const key of Object.keys(accumulator) as (keyof typeof accumulator)[]) { accumulator[key] += nutrition[key]; }
            return accumulator;
         }, 
         { calories: 0, fat: 0, cholesterol: 0, sodium: 0, potassium: 0, carbohydrates: 0, fibre: 0, sugar: 0, protein: 0 }
      );
   }



   async create(recipeDraft: Omit<TypeUnsavedRecipe, 'nutrition'>): Promise<ClassRecipe> {
      const [claimedImageReference, nutrition] = await Promise.all([
         (recipeDraft.imageReference ? this.imagesService.claimImage(recipeDraft.imageReference._id) : undefined),
         this.calculateNutrition(recipeDraft.ingredientList),
      ]);
      return this.fromRecord(await this.repository.create({ ...recipeDraft, imageReference: claimedImageReference, nutrition }));
   }



   async delete(_id: Types.ObjectId): Promise<void> {
      const recipe = await this.repository.delete(_id);
      if (recipe.imageReferenceId) { await this.imagesService.delete(recipe.imageReferenceId); }
   }



   @Reauthenticate
   async deleteEverything(_reauthenticationProof: ReauthenticationProof): Promise<void> {
      await this.repository.deleteEverything();
   }



   async get(_id: Types.ObjectId): Promise<ClassRecipe> {
      return this.fromRecord(await this.repository.get(_id));
   }



   async search(parameters: GetRecipeListParams): Promise<TypePaginatedList<ClassRecipe>> {
      const { title, ownerIdList, ingredientIdList, visibilityList = ['public'], skip = 0, limit = 12 } = parameters;

      const recipes = await this.repository.search({ ownerIdList, title, ingredientIdList, visibilityList, skip, limit });

      return {
         ...recipes,
         list: await Promise.all(recipes.list.map((recipe) => { return this.fromRecord(recipe); })) 
      };
   }



   async update(_id: Types.ObjectId, updateFields: Partial<TypeUnsavedRecipe>): Promise<TypeUnsavedRecipe> {
      const oldRecipeRecord = await this.repository.get(_id);
      const [nutrition, imageReference] = await Promise.all([
         (updateFields.ingredientList ? this.calculateNutrition(updateFields.ingredientList) : oldRecipeRecord.nutrition), // get the updated nutrition field
         (updateFields.imageReference ? this.imagesService.replace({ outdatedImageReferenceId: oldRecipeRecord.imageReferenceId ?? undefined, newImageReference: updateFields.imageReference }) : undefined) // replace the image saved in the bucket
      ]);

      const returnedRecord = await this.repository.update(_id, { ...updateFields, nutrition, imageReference });
      return this.fromRecord(returnedRecord);
   }


   //* ------ PRIVATE FUNCTIONS ------

   private async fromRecord (record: RecordRecipe): Promise<ClassRecipe> {
      const [
         signedImageUrl,
         ingredientList,
      ] = await Promise.all([
         record.imageReferenceId ? this.imagesService.presign(record.imageReferenceId) : undefined,
         this.ingredientsService.fromRecordList(record.ingredientList),
      ]);

      return new ClassRecipe({
         ...record,
         signedImageUrl,
         ingredientList,
      })

   }
   
}