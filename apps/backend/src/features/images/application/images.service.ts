import type { ImagesRepository } from "../infrastructure/images.repository";
import type { Types } from "mongoose";
import type { TypeImageReference } from "../domain/images.types";
import { Reauthenticate } from "../../authorization/decorators/Reauthenticate";
import { AccessControlled } from "../../authorization/decorators/ProtectedRepositoryDatabaseFunctions";
import type { AuthorizationService, ReauthenticationProof } from "../../authorization/authorization.service";


export class ImagesService extends AccessControlled {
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



   async claimImage(imageReferenceId: Types.ObjectId): Promise<TypeImageReference> {
      return await this.repository.updateImageReferenceStatus(imageReferenceId, 'active');
   }



   async deleteExpiredImages(ttlMs: number): Promise<void> {
      const cutoff = new Date(Date.now() - ttlMs);

      const candidates = await this.repository.searchImageReference({ statusList: ["deleting", "pending"], cutoff })

      for (const imageRecord of candidates) {
         await this.repository.delete(imageRecord);
      }
   }



   async delete(imageReferenceId: Types.ObjectId): Promise<void> {
      const imageRecord = await this.repository.prepareForDeletion(imageReferenceId);
      await this.repository.delete(imageRecord);
   }



   @Reauthenticate
   async deleteEverything(_reauthenticationProof: ReauthenticationProof) {
      await this.repository.deleteEverything();
   }



   async presign(imageReferenceId: Types.ObjectId): Promise<string> {
      const imageRecord = await this.repository.get(imageReferenceId);
      return this.repository.sign(imageRecord);
   }



   async pushImage(payload: { location: 'recipes' | 'users', file: File }): Promise<TypeImageReference> {
      return this.repository.create(payload);
   }



   async replace({ outdatedImageReferenceId, newImageReference }: { outdatedImageReferenceId: Types.ObjectId | undefined, newImageReference: TypeImageReference }): Promise<TypeImageReference> {
      if (outdatedImageReferenceId) {
         const outdatedImageReference = await this.repository.prepareForDeletion(outdatedImageReferenceId);

         if (outdatedImageReference.key === newImageReference.key) { 
            console.warn("@/src/features/images/application/images.service.ts --> replace(): Image being replaced shared a key with the replacing image, replace() should not have been called");
            return this.claimImage(outdatedImageReferenceId); //* undo deleting status and let garbage collection clean up the new image reference
         }
         await this.repository.delete(outdatedImageReference)
      }
      return this.claimImage(newImageReference._id);
   }



}