import { Schema, Types, model, type HydratedDocument, type InferSchemaType, type Require_id, type SchemaDefinitionProperty } from 'mongoose';
import { ingredientSchema, nutritionSchema, type ModifiedTypeIngredient } from '../../ingredients/domain/ingredient.module';
import type ClassRecipe from './recipe.class';



// a version of { TypeRecipe } that has been modified to fit what mongoose wants
type ModifiedTypeRecipe = Omit<ClassRecipe, '_id' | 'signedImageUrl' | 'ingredientList'> & {
    imageReferenceId: Types.ObjectId[];
    ingredientList: ModifiedTypeIngredient[];
}

// the actual definition of recipe used by the mongoose
const recipeDefinition = {
    ownerId: { type: Schema.Types.ObjectId, required: true, immutable: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    imageReferenceId: { type: Schema.Types.ObjectId },
    ingredientList: { type: [ingredientSchema], required: true, validate: { validator: (v: unknown[]) => v.length > 0, message: 'ingredientList cannot be empty' } },
    instructionList: { type: [String], required: true, validate: { validator: (v: unknown[]) => v.length > 0, message: 'instructionList cannot be empty' } },
    nutrition: { type: nutritionSchema, required: true },
    visibility: { type: String, enum: ['public', 'private', 'personal'], default: 'public' },
} as const satisfies Record<keyof ModifiedTypeRecipe, SchemaDefinitionProperty>;

const recipeSchema = new Schema(
    recipeDefinition, 
    { 
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

export type RecordRecipe = Require_id<InferSchemaType<typeof recipeSchema>>;
export type DocumentRecipe = HydratedDocument<RecordRecipe>;
export const ModelRecipe = model<RecordRecipe>('Recipe', recipeSchema);