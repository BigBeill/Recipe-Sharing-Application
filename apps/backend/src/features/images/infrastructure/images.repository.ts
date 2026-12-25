import type { ImageReferenceType, } from "../domain/images.types";
import { Protected } from "../../authorization/decorators/Protected";
import type { AuthorizationService } from "../../authorization/authorization.service";
import imageBucket from "#imageBucket";
import { sql } from "drizzle-orm";
import { ProtectedRepository } from "../../authorization/decorators/ProtectedRepository";
import { ImageReferenceIdType, ImageReferencesTable } from "@recipe-sharing-application/database/tables";

export class ImagesRepository extends ProtectedRepository {
   private readonly imageReferencesTable;

   constructor({
      authorizationService,
   } : {
      authorizationService: AuthorizationService,
   }) {
      super({ authorizationService });
      this.imageReferencesTable = new ImageReferencesTable(this.accessInformation);
   }



   @Protected
   async create(payload: { location: 'recipes' | 'users', file: File }): Promise<ImageReferenceType> {
      const key = await imageBucket.putObject(payload.location, payload.file);
      const record = this.imageReferencesTable.insert({ key, status: 'pending' });
      return record;
   }



   @Protected
   async delete(imageReference: ImageReferenceType): Promise<void> {
      if (imageReference.status !== 'deleting') { await this.imageReferencesTable.updateOne(imageReference.id, { status: 'deleting' }); }

      try { await imageBucket.deleteObject(imageReference.key); }
      catch(error) { 
         console.error("filed to delete image from the railway bucket"); 
         throw error; 
      }

      await this.imageReferencesTable.deleteOne(imageReference.id);
   }



   @Protected
   async deleteEverything(): Promise<void> {
      const imageReferenceList = await this.imageReferencesTable.updateMany({ 
         where: () => { return sql`true`; } 
      }, { 
         status: 'deleting' 
      });

      await Promise.all(imageReferenceList.map((imageReference) => { return imageBucket.deleteObject(imageReference.key) }));

      await this.imageReferencesTable.deleteMany({
         where: () => { sql`true`; }
      });
   }



   async get(imageReferenceId: ImageReferenceIdType): Promise<ImageReferenceType> {
      return this.imageReferencesTable.get(imageReferenceId);
   }



   async sign(imageReference: ImageReferenceType): Promise<string> {
      return imageBucket.presign(imageReference.key);
   }



   @Protected
   async updateImageReferenceStatus(id: ImageReferenceIdType , status: "pending" | "active" | "deleting"): Promise<ImageReferenceType> {
      return this.imageReferencesTable.updateOne(id, { status });
   }
}