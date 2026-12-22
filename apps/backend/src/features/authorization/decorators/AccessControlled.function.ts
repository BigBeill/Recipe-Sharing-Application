import { RepositoryTableFunctions } from "@recipe-sharing-application/database";
import type { AuthorizationService } from "../authorization.service";

export abstract class ProtectedRepositoryTableFunction extends RepositoryTableFunctions {
   protected readonly authorization: AuthorizationService;
   protected override readonly clientId;
   protected override readonly getFriendIdList;

   constructor({ authorizationService }: { authorizationService: AuthorizationService }) {
      super();
      this.authorization = authorizationService;
      this.clientId = this.authorization.clientId;
      this.getFriendIdList = this.authorization.getFriendIdList();
   }
}