import { Schema, type InferSchemaType, type SchemaDefinitionProperty } from "mongoose";
import type { ClassRecipeIngredient } from "./ingredient.class";
import type { TypeNutrition } from "../../recipes/domain/recipes.types";

// a version of { TypeIngredient.portion } that has been modified to fit what mongoose wants
export type ModifiedTypePortion = Omit<ClassRecipeIngredient['portion'], 'description'>;

// the actual definition of portion used by the mongoose
const portionDefinition = {
   _id: { type: Number, required: true },
   amount: { type: Number, required: true },
} as const satisfies Record<keyof ModifiedTypePortion, SchemaDefinitionProperty>;

const portionSchema = new Schema(portionDefinition, { _id: false });
export type RecordPortion = InferSchemaType<typeof portionSchema>



// a version of { TypeIngredient } that has been modified to fit what mongoose wants
export type ModifiedTypeIngredient = Omit<ClassRecipeIngredient, 'description' | 'commonName' | 'portion'> & {
    portion: ModifiedTypePortion;
};

// the actual definition of ingredient used by the mongoose
const ingredientDefinition = {
   _id: { type: Number, required: true },
   label: { type: String, validate: { validator: (v: unknown) => v !== null, message: 'label cannot be null' } },
   portion: { type: portionSchema, required: true }
} as const satisfies Record<keyof ModifiedTypeIngredient, SchemaDefinitionProperty>;

export const ingredientSchema = new Schema(ingredientDefinition, { _id: false });
export type RecordIngredient = InferSchemaType<typeof ingredientSchema>;



// a version of { TypeNutrition } that has been modified to fit what mongoose wants
type ModifiedTypeNutrition = TypeNutrition;

// the actual definition of nutrition used by the mongoose
const nutritionDefinition = {
   calories: { type: Number, required: true },
   fat: { type: Number, required: true },
   cholesterol: { type: Number, required: true },
   sodium: { type: Number, required: true },
   potassium: { type: Number, required: true },
   carbohydrates: { type: Number, required: true },
   fibre: { type: Number, required: true },
   sugar: { type: Number, required: true },
   protein: { type: Number, required: true },
} as const satisfies Record<keyof ModifiedTypeNutrition, SchemaDefinitionProperty>;

export const nutritionSchema = new Schema(nutritionDefinition, { _id: false });
export type RecordNutrition = InferSchemaType<typeof nutritionSchema>;