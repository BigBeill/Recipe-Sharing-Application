import type { Types } from "mongoose";
import type { ClassFields } from "../../../common/utils/classes";
import type { TypeRelationship } from "../../relationships/domain/relationships.types";

export default class ClassUser {
   #brand = true;
   readonly _id: Types.ObjectId;
   readonly name: string;
   readonly email?: string;
   readonly bio?: string;
   readonly signedImageUrl?: string;
   readonly relationship?: TypeRelationship | null;

   constructor (data: ClassFields<ClassUser>) {
      this._id = data._id;
      this.name = data.name;
      this.email = data.email;
      this.bio = data.bio;
      this.signedImageUrl = data.signedImageUrl;
      this.relationship = data.relationship;
   }
}