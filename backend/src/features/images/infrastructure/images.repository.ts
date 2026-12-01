import { type Types } from "mongoose";
import type { TypeImageReference } from "../domain/images.types";
import { ModelImageReference, type RecordImageReference } from "../../../externalResources/database/mongoose/schemas/imageReference.schema";
import { Protected } from "../../authorization/decorators/Protected";
import { AccessControlled } from "../../authorization/decorators/AccessControlled.function";
import { AppErrorNotFound } from "../../../global/departingData/errorClasses";
import type { BucketRepository } from "./bucket.repository";
import type { AuthorizationService } from "../../authorization/authorization.service";

interface FetchParams {
   cutoff?: Date;
   statusList?: ('active' | 'deleting' | 'pending')[]
}

export class ImagesRepository extends AccessControlled {
   private readonly bucket: BucketRepository;

   constructor({
      authorizationService,
      bucketRepository,
   } : {
      authorizationService: AuthorizationService,
      bucketRepository: BucketRepository,
   }) {
      super({ authorizationService });
      this.bucket = bucketRepository;
   }



   @Protected
   async create(payload: { location: 'recipes' | 'users', file: File }): Promise<RecordImageReference> {
      const key = await this.bucket.create(payload);
      return await ModelImageReference.create({ key, owner: this.authorization.requireClientId(), status: 'pending' });
   }



   @Protected
   async delete(imageReference: RecordImageReference): Promise<void> {
      //* make sure image is marked as 'deleting'
      if (imageReference.status === 'deleting') { await this.prepareForDeletion(imageReference._id); }

      //* delete the image from the bucket
      try { await this.bucket.delete(imageReference.key) }
      catch(error) {
         console.error("@/src/features/images/infrastructure/images.repository.ts --> delete(): this function failed to delete image from the railway bucket");
         throw error;
      }

      //* clean up the image reference
      await ModelImageReference.deleteOne(
         {
            _id: imageReference._id, 
            owner: this.authorization.requireClientId(),
         }
      )
      .orFail(() => { throw new AppErrorNotFound('imageReference'); });
   }



   @Protected 
   async deleteEverything(): Promise<void> {
      await ModelImageReference.updateMany({ owner: this.authorization.requireClientId() }, { status: 'deleting' });
      const imageReferenceList = await ModelImageReference.find({ owner: this.authorization.requireClientId(), status: 'deleting' });
      await Promise.all(imageReferenceList.map((imageReference) => this.bucket.delete(imageReference.key)));
      await ModelImageReference.deleteMany({ owner: this.authorization.requireClientId() });
   }



   async get(imageReferenceId: Types.ObjectId): Promise<RecordImageReference> {
      return ModelImageReference.findOne({ _id: imageReferenceId }).orFail(() => { throw new AppErrorNotFound('imageReference'); });
   }



   @Protected
   async prepareForDeletion(outdatedImageReferenceId: Types.ObjectId):Promise<RecordImageReference> {
      return ModelImageReference.findOneAndUpdate(
         { _id: outdatedImageReferenceId, owner: this.authorization.requireClientId() },
         { status: 'deleting' },
         { runValidators: true }
      )
      .lean()
      .orFail(() => { throw new AppErrorNotFound('imageReference'); });
   }



   async searchImageReference({ cutoff, statusList = ['active'] }: FetchParams): Promise<RecordImageReference[]>{
      const statusConditions = statusList.map((status) => {
         return { status, ...(cutoff && { createdAt: { $lt: cutoff } }) }
      });

      return ModelImageReference.find({ $or: statusConditions })
         .select("_id key status")
         .lean();
   }



   async sign(imageReference: TypeImageReference): Promise<string> {
      return this.bucket.sign(imageReference.key);
   }



   @Protected
   async updateImageReferenceStatus(_id: Types.ObjectId , status: "pending" | "active" | "deleting"): Promise<RecordImageReference> {
      const updatedRecord = await ModelImageReference.findOneAndUpdate({ _id, owner: this.authorization.requireClientId() }, { status }, { runValidators: true } ).lean();
      if (!updatedRecord) { throw new AppErrorNotFound('image'); }
      return updatedRecord;
   }
}