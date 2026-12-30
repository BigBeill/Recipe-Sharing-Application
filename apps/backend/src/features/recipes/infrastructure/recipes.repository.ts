import { escapeRegex } from "../../../common/utils/filter";
import { Protected } from "../../authorization/decorators/Protected";
import { AppErrorNotFound } from "../../../global/departingData/errorClasses";
import type { RecipeDraft, RecipeType } from "../domain/recipes.types";
import { RecipeIdType, RecipeIngredientsTable, RecipesTable, UserIdType } from "@recipe-sharing-application/database/tables";
import { ProtectedRepository } from "../../authorization/decorators/ProtectedRepository";



interface SearchParams {
   // ? recipe characteristics filters
   title?: string;
   ownerIdList?: UserIdType[];
   ingredientIdList?: number[];
   visibilityList: ('public' | 'private' | 'personal')[];

   //? operational constraints
   skip?: number;
   limit?: number;
}



export class RecipesRepository extends ProtectedRepository {

   private readonly recipesTable = new RecipesTable(this.authenticationInformation);
   private readonly recipeIngredientsTable = new RecipeIngredientsTable(this.authenticationInformation);



   @Protected
   async create(recipeDraft: RecipeDraft): Promise<RecipeType> {
      const recipe = this.recipesTable.insert(recipeDraft);
      return recipe;
   }



   @Protected
   async delete(recipeId: RecipeIdType): Promise<RecipeDraft> {
      return ModelRecipe.findOneAndDelete({ 
         _id: recipeId, 
         ownerId: this.authorization.requireClientId(),
      })
      .orFail(() => { throw new AppErrorNotFound('recipes'); });
   }


   
   @Protected
   async deleteEverything(): Promise<void> {
      await ModelRecipe.deleteMany({ ownerId: this.authorization.requireClientId() });
   }



   async get(_id: Types.ObjectId): Promise<RecordRecipe> {
      const recipeRecord = await ModelRecipe.findOne({
         _id,
         $or: [
            { visibility: 'public' },
            ...(this.authorization.clientId ? [
                  { visibility: 'private' as const, ownerId: this.authorization.clientId },
                  { visibility: 'private' as const, ownerId: { $in: (await this.authorization.getFriendIdList()) } },
                  { visibility: 'personal' as const, ownerId : this.authorization.clientId },
               ] : []
            ),
         ]
      })
      .lean<RecordRecipe | null>();
      if (!recipeRecord) { throw new AppErrorNotFound('recipe'); }
      return recipeRecord;
   }



   async search(parameters: SearchParams): Promise<TypePaginatedList<RecordRecipe>> {
      const { title, ownerIdList, ingredientIdList, visibilityList, skip, limit } = parameters;

      const recipeAccessConstraintsList = [
         ...(visibilityList.includes('public') ? [{ visibility: 'public' }] : []),
         ...(visibilityList.includes('private') ? [{ $or: [{ visibility: 'public' }, { visibility: 'private' }], ownerId: { $in: [...(await this.authorization.getFriendIdList()), this.authorization.requireClientId()] } }] : []),
         ...(visibilityList.includes('personal') ? [{ $or: [{ visibility: 'public' }, { visibility: 'private' }, { visibility: 'personal' }], ownerId: this.authorization.requireClientId() }] : []),
      ]

      const recipeRequiredConditions = {
         $match: {
            $or: recipeAccessConstraintsList,
            ...(ownerIdList && { ownerId: { $in: ownerIdList } }),
            ...(title && { title: { $regex: escapeRegex(title), $options: 'i' } }),
            ...(ingredientIdList && { 'ingredientList._id': { $all: ingredientIdList } }),
         }
      }

      const recordRangeConditions = {
         $facet: {
            itemList: [
               { $skip: skip ?? 0 },
               { $limit: limit ?? 128 },
            ],
            countList: [{ $count: 'count' }],
         }
      }

      const [result] = await ModelRecipe.aggregate([
         recipeRequiredConditions,
         { $sort: { createdAt: -1, _id: -1 } },
         recordRangeConditions,
      ]);
      
      return { list: result.itemList, count: result.countList[0]?.count ?? 0, firstItemIndex: skip ?? 0 };
   }



   @Protected
   async update(_id: Types.ObjectId, updateFields: Partial<TypeUnsavedRecipe>): Promise<RecordRecipe> {
      const recipeRecord = await ModelRecipe.findOneAndUpdate({ _id, ownerId: this.authorization.requireClientId() }, updateFields, { runValidators: true } );
      if (!recipeRecord) { throw new AppErrorNotFound('recipe'); }
      return recipeRecord;
   }



}