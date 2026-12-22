import type { AuthorizationRepository } from "./authorization.repository";
import type { AuthenticationService } from "../authentication/application/authentication.service";
import { AppErrorUnauthorized } from "../../global/departingData/errorClasses";
import { UserIdSchema, UserIdType } from "@recipe-sharing-application/database";
import { FriendshipType } from "#features/relationships/domain/relationships.types.js";
import { UnverifiedUserInformationSchema } from "#features/authentication/infrastructure/authentication.repository.js";

declare const reauthenticationProof: unique symbol;
export type ReauthenticationProof = { readonly [reauthenticationProof]: true };

export class AuthorizationService {
   private readonly repository: AuthorizationRepository;
   private readonly authenticationService: AuthenticationService

   private _clientId: UserIdType | undefined;
   private _friendIdList: UserIdType[] | undefined;
   private _reauthenticated: boolean;

   constructor({ clientId, authorizationRepository, authenticationService }: { 
      clientId: UserIdType| undefined, 
      authorizationRepository: AuthorizationRepository,
      authenticationService: AuthenticationService,
   }) {
      this._clientId = clientId
      this.repository = authorizationRepository;
      this.authenticationService = authenticationService;
      this._reauthenticated = false;
   }

   public get clientId() { return this._clientId; }

   public requireClientId() {
      if (!this._clientId) { throw new AppErrorUnauthorized(); }
      else { return this._clientId }
   }

   private filterFriendshipsList(friendshipList: FriendshipType[]): UserIdType[] {
      return friendshipList.flatMap((friendship) => {
         if (friendship.userAId == this.clientId) { return friendship.userBId; }
         else { return friendship.userAId; }
      });
   }

   public async getFriendIdList(): Promise<UserIdType[]> {
      if (!this._friendIdList) {
         if (!this._clientId) { this._friendIdList = [] }
         else this._friendIdList = this.filterFriendshipsList(await this.repository.searchFriendships(this._clientId))
      }

      return this._friendIdList;
   }

   public get reauthenticated() { return this._reauthenticated; }

   async reauthenticate(password: string): Promise<ReauthenticationProof> {
      if (!this._reauthenticated) {
         await this.authenticationService.authenticate(UnverifiedUserInformationSchema.parse({ id: this.requireClientId() }), password);
         this._reauthenticated = true;
      }
      return {} as ReauthenticationProof;
   }
}