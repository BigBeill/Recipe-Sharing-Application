import type { ClassFields } from "../../../common/utils/classes";


export class ClassIngredient {
   #brand = true;
   readonly _id: number;
   readonly description: string;
   readonly commonName?: string;

   constructor(data: ClassFields<ClassIngredient>) {
      this._id = data._id;
      this.description = data.description;
      this.commonName = data.commonName;
   }
}

export class ClassRecipeIngredient extends ClassIngredient {
   readonly label?: string;
   readonly portion: {
      _id: number;
      description: string;
      amount: number;
   }

   constructor (data: ClassFields<ClassRecipeIngredient>) {
      super(data);
      this.label = data.label;
      this.portion = data.portion;
   }
}