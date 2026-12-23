import { tableFunctions } from "@recipe-sharing-application/database";
import { passwordResetTokenRepositoryPackage, passwordResetTokensTable } from "@recipe-sharing-application/database/tables";
import { PasswordResetTokenType } from "../domain/authentication.types";

export class passwordResetTokenRepository {
   private readonly tableFunctions: tableFunctions<typeof passwordResetTokensTable>;

   constructor() {
      this.tableFunctions = new tableFunctions(passwordResetTokenRepositoryPackage)
   }

   async consume (tokenHash: string): Promise<PasswordResetTokenType> {
      const record = this.tableFunctions.deleteOne({
         where: (table, { and, eq, gt }) => {
            return and(
               eq(table.tokenHash, tokenHash),
               gt(table.expiresAt, new Date())
            )
         },
      });
      return record;
   }

   
}