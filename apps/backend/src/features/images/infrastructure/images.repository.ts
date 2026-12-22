import type { ImageReferenceType, } from "../domain/images.types";
import { Protected } from "../../authorization/decorators/Protected";
import { AppErrorNotFound } from "../../../global/departingData/errorClasses";
import type { AuthorizationService } from "../../authorization/authorization.service";
import imageBucket from "#imageBucket";
import { database, ImageReferenceIdType } from "@recipe-sharing-application/database";
import { imageReferencesTable } from "@recipe-sharing-application/database/schemas";
import { ImageReferenceSelectSchema } from "@recipe-sharing-application/database/validation";
import { and, eq } from "drizzle-orm";
import { NotFoundError } from "elysia";
import { ProtectedRepositoryTableFunction } from "#features/authorization/decorators/AccessControlled.function.js";

interface FetchParams {
   cutoff?: Date;
   statusList?: ('active' | 'deleting' | 'pending')[]
}

export class ImagesRepository extends ProtectedRepositoryTableFunction {

   constructor({
      authorizationService,
   } : {
      authorizationService: AuthorizationService,
   }) {
      super({ authorizationService });
   }



   @Protected
   async create(payload: { location: 'recipes' | 'users', file: File }): Promise<ImageReferenceType> {
      const table = imageReferencesTable;
      const key = await imageBucket.putObject(payload.location, payload.file);
      const [record] = await database
         .insert(table)
         .values({
            key,
            ownerId: this.authorization.requireClientId(),
            status: 'pending',
         })
         .returning({
            id: table.id,
            key: table.key,
            ownerId: table.ownerId,
            status: table.status,
         });
      return ImageReferenceSelectSchema.parse(record);
   }



   @Protected
   async delete(imageReference: ImageReferenceType): Promise<void> {
      const table = imageReferencesTable;
      if (imageReference.status === 'deleting') { await this.prepareForDeletion(imageReference.id); }

      try { await imageBucket.deleteObject(imageReference.key) }
      catch(error) {
         console.error("@/src/features/images/infrastructure/images.repository.ts --> delete(): this function failed to delete image from the railway bucket");
         throw error;
      }

      await database
         .delete(table)
         .where(
            and(
               eq(table.ownerId, this.authorization.requireClientId()),
               eq(table.id, imageReference.id),
            )
         )
   }



   @Protected
   async deleteEverything(): Promise<void> {
      const table = imageReferencesTable;

      const recordList = await database
         .update(table)
         .set({ status: 'deleting' })
         .where(
            eq(table.ownerId, this.authorization.requireClientId())
         )
         .returning({
            id: table.id,
            key: table.key,
            ownerId: table.ownerId,
            status: table.status,
         });

      await Promise.all(recordList.map((record) => { return imageBucket.deleteObject(record.key) }));
      await database
         .delete(table)
         .where(
            eq(table.ownerId, this.authorization.requireClientId())
         );
   }



   async get(imageReferenceId: ImageReferenceIdType): Promise<ImageReferenceType> {
      const table = imageReferencesTable;
      const [record] = await database
         .select({
            id: table.id,
            key: table.key,
            ownerId: table.ownerId,
            status: table.status,
         })
         .from(table)
         .where(
            and(
               eq(table.ownerId, this.authorization.requireClientId()),
               eq(table.id, imageReferenceId),
            )
         );
      if (!record) { throw new NotFoundError(); }
      else { return ImageReferenceSelectSchema.parse(record); }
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
      return clientBucket.presign(imageReference.key);
   }



   @Protected
   async updateImageReferenceStatus(_id: Types.ObjectId , status: "pending" | "active" | "deleting"): Promise<RecordImageReference> {
      const updatedRecord = await ModelImageReference.findOneAndUpdate({ _id, owner: this.authorization.requireClientId() }, { status }, { runValidators: true } ).lean();
      if (!updatedRecord) { throw new AppErrorNotFound('image'); }
      return updatedRecord;
   }
}