import removeMongooseNoise from "../../../common/utils/removeMongooseNoise";
import type { RecipesService } from "../../recipes/application/recipes.service";
import type { UsersRepository } from "../infrastructure/users.repository";
import type { ImagesService } from "../../images/application/images.service";
import type { TypeUser } from "../domain/users.types";
import type { Types } from "mongoose";
import type { TypeImageReference } from "../../images/domain/images.types";
import type { TypePaginatedList } from "../../../common/domain/types.common";
import { Reauthenticate } from "../../authorization/decorators/Reauthenticate";
import type { AuthorizationService, ReauthenticationProof } from "../../authorization/authorization.service";
import { AccessControlled } from "../../authorization/decorators/AccessControlled.function";
import type { RelationshipsService } from "../../relationships/application/relationships.service";
import { hashPassword } from "../../../common/utils/password";
import type { AuthenticationService } from "../../authentication/application/authentication.service";
import type { TypeAuthResult } from "../../authentication/domain/auth.types";
import { Protected } from "../../authorization/decorators/Protected";
import { AppErrorConflict, AppErrorNotFound, AppErrorUnauthorized } from "../../../global/departingData/errorClasses";



interface GetUserParams {
   includeRelationship?: boolean;
}

interface SearchUsersParams {
   _id?: Types.ObjectId,
   name?: string,
   includeRelationship?: boolean,
   skip?: number,
   limit?: number,
}

interface UpdateAccountParams {
   name?: string;
   email?: string;
   bio?: string;
   imageReference?: TypeImageReference;
}

interface RegisterParams {
   name: string, 
   email: string, 
   password: string,
}



export class UsersService extends AccessControlled {
   private readonly repository: UsersRepository;
   private readonly recipesService: RecipesService;
   private readonly imagesService: ImagesService;
   private readonly relationshipService: RelationshipsService;
   private readonly authenticationService: AuthenticationService;

   constructor({ authorizationService, usersRepository, recipesService, imagesService, relationshipsService, authenticationService }: { 
      authorizationService: AuthorizationService,
      usersRepository: UsersRepository, 
      recipesService: RecipesService, 
      imagesService: ImagesService,
      relationshipsService: RelationshipsService,
      authenticationService: AuthenticationService,
   }) {
      super({ authorizationService });
      this.repository = usersRepository;
      this.recipesService = recipesService;
      this.imagesService = imagesService;
      this.relationshipService = relationshipsService;
      this.authenticationService = authenticationService;  
   }



   @Reauthenticate
   async changePassword(_reauthenticationProof: ReauthenticationProof, newPassword: string ): Promise<void> {
      const passwordHash = await hashPassword(newPassword);
      await this.repository.updatePassword(passwordHash);
   }



   @Protected
   @Reauthenticate
   async delete(reauthenticationProof: ReauthenticationProof): Promise<void> {

      //* delete any resources associated with the account
      await Promise.all([
         this.recipesService.deleteEverything(reauthenticationProof),
         this.imagesService.deleteEverything(reauthenticationProof),
         this.relationshipService.deleteEverything(reauthenticationProof),
      ])

      await this.repository.delete();
      await this.authenticationService.cleanSavedTokens(this.authorization.requireClientId());
   }



   async get(_id: Types.ObjectId, { includeRelationship }: GetUserParams): Promise<TypeUser> {
      const [user, relationship] = await Promise.all([
         this.repository.getUser(_id),
         (!includeRelationship ? undefined : this.relationshipService.findRelationship({ ownerId: _id, targetId: this.authorization.requireClientId() })),
      ]);

      const signedImageUrl = user.imageReferenceId ? await this.imagesService.getSignedURL(user.imageReferenceId) : undefined;

      return { ...user, signedImageUrl, relationship };
   }



   async create(params: RegisterParams): Promise<TypeAuthResult> {
      const { name, email, password } = params;

      const conflictingUserField = await this.repository.checkConflicts({ name, email });
      if (conflictingUserField) { throw new AppErrorConflict(`${ conflictingUserField } is already being used by another user`); }
      
      const passwordHash = await hashPassword(password);
      const user = await this.repository.create({ name, email, passwordHash });

      const refreshExpiresAt = new Date(Date.now() + (60 * 60 * 24 * 1000)) // 1 day in milliseconds

      return this.authenticationService.buildAuthResult(user._id, { expiresAt: refreshExpiresAt });
   }



   async graveyardCleanup(TTL: number): Promise<void> {
      await this.repository.graveyardCleanup(TTL);
   }



   async searchUsers(params: SearchUsersParams): Promise<TypePaginatedList<TypeUser>> {
      const { _id, name, skip, limit, includeRelationship } = params;
      if (includeRelationship && !this.authorization.clientId) { throw new AppErrorUnauthorized(); }

      const users = await this.repository.searchUser({ _id, name, skip, limit });
      
      const populatedList = await Promise.all (users.list.map(async (user): Promise<TypeUser> => {
         const [signedImageUrl, relationship] = await Promise.all([
            user.imageReferenceId ? this.imagesService.getSignedURL(user.imageReferenceId) : undefined,
            includeRelationship ? this.relationshipService.findRelationship({ ownerId: user._id }) : undefined,
         ])
         return { ...user, signedImageUrl, relationship };
      }));

      return { ...users, list: populatedList };
   }



   @Protected
   async resetPassword(password: string): Promise<void> {

      // hash the new password and remove any old instances of password reset requests
      await Promise.all([
         this.repository.updatePassword(await hashPassword(password)),
         this.authenticationService.cleanSavedTokens(this.authorization.requireClientId()),
      ]);
   }



   @Protected
   async update(newUser: UpdateAccountParams): Promise<TypeUser> {

      //* fetch the old user for reference
      const outdatedUser = await this.repository.getUserWithEmail();
 
      //* check for any conflicts with the new user
      const changingUniqueUserFields = {
         ...(outdatedUser.name !== newUser.name && { name: newUser.name }),
         ...(outdatedUser.email !== newUser.email && { email: newUser.email }),
      }

      if (Object.keys(changingUniqueUserFields).length !== 0) {
         const conflictingUserField = await this.repository.checkConflicts(changingUniqueUserFields);
         if (conflictingUserField) { throw new AppErrorConflict(`${ conflictingUserField } has already been taken`); }
      }

      let updatedImageReference = undefined;
      //* replace the image if needed
      if (newUser.imageReference) {
         updatedImageReference = await this.imagesService.replace({
            outdatedImageReferenceId: outdatedUser.imageReferenceId,
            newImageReference: newUser.imageReference
         });
      }

      return this.repository.updateUser({ ...newUser, imageReferenceId: updatedImageReference?._id  });
   }



}