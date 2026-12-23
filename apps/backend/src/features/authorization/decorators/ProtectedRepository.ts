import { BaseTable, RepositoryPackageType, tableFunctions } from "@recipe-sharing-application/database";
import type { AuthorizationService } from "../authorization.service";

export abstract class ProtectedRepository {
   protected readonly authorization: AuthorizationService;

   constructor({ authorizationService }: { authorizationService: AuthorizationService }) {
      this.authorization = authorizationService;
   }

   //* Helper function that injects clientId and getFriendsIdList into the database table functions class
   protected createProtectedTable<T extends BaseTable>(repositoryPackage: RepositoryPackageType<T>) {
      return new tableFunctions(repositoryPackage, {
         clientId: this.authorization.clientId,
         getFriendsIdList: () => this.authorization.getFriendIdList(),
      });
   }
}