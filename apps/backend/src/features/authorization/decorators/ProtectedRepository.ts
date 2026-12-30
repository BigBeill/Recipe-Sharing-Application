import { UserIdType } from "@recipe-sharing-application/database/tables";
import type { AuthorizationService } from "../authorization.service";

export abstract class ProtectedRepository {
   protected readonly authorization: AuthorizationService;
   protected readonly authenticationInformation: { clientId?: UserIdType, getFriendsIdList?: () => Promise<UserIdType[]> };

   constructor({ authorizationService }: { authorizationService: AuthorizationService }) {
      this.authorization = authorizationService;
      this.authenticationInformation = { clientId: this.authorization.clientId,  getFriendsIdList: this.authorization.getFriendIdList}
   }
}