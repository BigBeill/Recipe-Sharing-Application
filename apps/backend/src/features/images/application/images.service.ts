import type { ImagesRepository } from "../infrastructure/images.repository";
import { Reauthenticate } from "../../authorization/decorators/Reauthenticate";
import type { AuthorizationService, ReauthenticationProof } from "../../authorization/authorization.service";
import { ProtectedRepository } from "../../authorization/decorators/ProtectedRepository";
import { ImageReferenceIdType, imageReferencesTable } from "@recipe-sharing-application/database/tables";
import { ImageReferenceType } from "../domain/images.types";


export class ImagesService extends ProtectedRepository {
   private readonly repository: ImagesRepository;

   constructor({
      authorizationService,
      imagesRepository,
   }: {
      authorizationService: AuthorizationService,
      imagesRepository: ImagesRepository, 
   }) {
      super({ authorizationService });
      this.repository = imagesRepository;
   }



   async claimImage(imageReferenceId: ImageReferenceIdType): Promise<ImageReferenceType> {
      return await this.repository.updateImageReferenceStatus(imageReferenceId, 'active');
   }



   async delete(imageReferenceId: ImageReferenceIdType): Promise<void> {
      await this.repository.delete(imageReferenceId);
   }



   @Reauthenticate
   async deleteEverything(_reauthenticationProof: ReauthenticationProof) {
      await this.repository.deleteEverything();
   }



   async presign(imageReferenceId: ImageReferenceIdType): Promise<string> {
      const imageRecord = await this.repository.get(imageReferenceId);
      return this.repository.sign(imageRecord);
   }



   async pushImage(payload: { location: 'recipes' | 'users', file: File }): Promise<ImageReferenceType> {
      return this.repository.create(payload);
   }



   async replace({ outdatedImageReferenceId, newImageReference }: { outdatedImageReferenceId: ImageReferenceIdType | undefined, newImageReference: ImageReferenceType }): Promise<ImageReferenceType> {
      if (outdatedImageReferenceId) {
         const outdatedImageReference = await this.repository.get(outdatedImageReferenceId);

         if (outdatedImageReference.key === newImageReference.key) { 
            console.warn("@/src/features/images/application/images.service.ts --> replace(): Image being replaced shared a key with the replacing image, replace() should not have been called");
            return this.claimImage(outdatedImageReferenceId); //* undo deleting status and let garbage collection clean up the new image reference
         }
         await this.repository.delete(outdatedImageReference)
      }
      return this.claimImage(newImageReference._id);
   }



}