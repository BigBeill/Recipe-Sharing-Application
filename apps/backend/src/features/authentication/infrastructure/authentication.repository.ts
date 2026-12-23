import { PasswordHashType, PasswordResetTokenDraft, PasswordResetTokenType, RefreshTokenDraft, RefreshTokenType, ValidatedEmailType } from "../domain/authentication.types";
import z from "zod";
import { emailRepositoryPackage, passwordResetTokenRepositoryPackage, passwordResetTokensTable, refreshTokensRepositoryPackage, refreshTokensTable, usersRepositoryPackage, usersTable } from "@recipe-sharing-application/database/tables";
import { tableFunctions, UserIdSchema, UserIdType } from "@recipe-sharing-application/database";
import { AppErrorConflict, AppErrorNotFound } from "#errorClasses";


export const UnverifiedUserInformationSchema = z.union([
   z.object({ id: UserIdSchema }),
   z.object({ name: z.string() }),
   z.object({ email: z.string() }),
]).brand<"UnverifiedUserInformation">();
export type UnverifiedUserInformationType = z.infer<typeof UnverifiedUserInformationSchema>;



export class AuthenticationRepository {
   private readonly passwordsTableFunctions: tableFunctions<typeof usersTable>;
   private readonly emailsTableFunctions: tableFunctions<typeof usersTable>;
   private readonly passwordResetTokensTableFunctions: tableFunctions<typeof passwordResetTokensTable>;
   private readonly refreshTokensTableFunctions: tableFunctions<typeof refreshTokensTable>;

   constructor() {
      this.passwordsTableFunctions = new tableFunctions(usersRepositoryPackage);
      this.passwordResetTokensTableFunctions = new tableFunctions(passwordResetTokenRepositoryPackage);
      this.refreshTokensTableFunctions = new tableFunctions(refreshTokensRepositoryPackage);
      this.emailsTableFunctions = new tableFunctions(emailRepositoryPackage);
   }


   async consumePasswordResetToken (tokenHash: string): Promise<PasswordResetTokenType> {
      const record = this.passwordResetTokensTableFunctions.deleteOne({
         where: (table, { and, eq, gt }) => {
            return and(
               eq(table.tokenHash, tokenHash),
               gt(table.expiresAt, new Date())
            )
         },
      });
      return record;
   }


   async consumeRefreshToken(tokenHash: string): Promise<RefreshTokenType> {
      const record = this.refreshTokensTableFunctions.deleteOne({
         where: (table, { and, eq, gt }) => {
            return and(
               eq(table.tokenHash, tokenHash),
               gt(table.expiresAt, new Date())
            )
         },
      });
      return record;
   }



   async createPasswordResetToken(draft: PasswordResetTokenDraft): Promise<PasswordResetTokenType> {
      const record = await this.passwordResetTokensTableFunctions.insert(draft);
      return record;
   }



   async createRefreshToken(draft: RefreshTokenDraft): Promise<RefreshTokenType> {
      const record = await this.refreshTokensTableFunctions.insert(draft);
      return record;
   }



   async deletePasswordResetTokens(userId: UserIdType): Promise<void> {
      await this.passwordResetTokensTableFunctions.deleteMany({ where: (table, { eq }) => { return eq(table.ownerId, userId); }  })
   }



   async deleteRefreshTokens(userId: UserIdType): Promise<void> {
      await this.refreshTokensTableFunctions.deleteMany({ where: (table, { eq }) => { return eq(table.ownerId, userId); } });
   }


   //! VALUES FROM THIS REPOSITORY CONTAINS CONFIDENTIAL INFORMATION THAT SHOULD NOT BE RETURNED TO THE FRONTEND (returned object contains passwordHash)
   async getUserPassword(unverifiedUserInformation: UnverifiedUserInformationType): Promise<PasswordHashType> {
      const [record] = await this.passwordsTableFunctions.find({
         where: (table, { eq }) => { 
            if("id" in unverifiedUserInformation) { return eq(usersTable.id, unverifiedUserInformation.id); }
            else if("name" in unverifiedUserInformation) { return eq(usersTable.name, unverifiedUserInformation.name); }
            else if("email" in unverifiedUserInformation) { return eq(usersTable.email, unverifiedUserInformation.email); }
            else { throw new AppErrorConflict("Cannot authenticate a client using the following information"); }
         },
         limit: 1,
      });
      if (!record) { throw new AppErrorNotFound(); }
      else { return record; }
   }



   async validateEmail(email: string): Promise<ValidatedEmailType> {
      const [record] = await this.emailsTableFunctions.find({
         where: (table, { eq }) => { return eq(table.email, email); },
         limit: 1
      })
      if(!record) { throw new AppErrorNotFound(); }
      else { return record; }
   }
}