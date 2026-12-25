import { PasswordHashType, PasswordResetTokenDraft, PasswordResetTokenType, RefreshTokenDraft, RefreshTokenType, ValidatedEmailType } from "../domain/authentication.types";
import z from "zod";
import { AppErrorConflict, AppErrorNotFound } from "#errorClasses";
import { EmailTable, PasswordResetTokensTable, PasswordsTable, RefreshTokensTable, UserIdSchema, UserIdType } from "@recipe-sharing-application/database/tables";


export const UnverifiedUserInformationSchema = z.union([
   z.object({ id: UserIdSchema }),
   z.object({ name: z.string() }),
   z.object({ email: z.string() }),
]).brand<"UnverifiedUserInformation">();
export type UnverifiedUserInformationType = z.infer<typeof UnverifiedUserInformationSchema>;



export class AuthenticationRepository {
   private readonly passwordsTable = new PasswordsTable();
   private readonly emailsTable= new EmailTable();
   private readonly passwordResetTokensTable = new PasswordResetTokensTable();
   private readonly refreshTokensTable = new RefreshTokensTable();



   async consumePasswordResetToken (tokenHash: string): Promise<PasswordResetTokenType> {
      const record = this.passwordResetTokensTable.deleteMany({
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
      const record = this.refreshTokensTable.deleteMany({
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
      const record = await this.passwordResetTokensTable.insert(draft);
      return record;
   }



   async createRefreshToken(draft: RefreshTokenDraft): Promise<RefreshTokenType> {
      const record = await this.refreshTokensTable.insert(draft);
      return record;
   }



   async deletePasswordResetTokens(userId: UserIdType): Promise<void> {
      await this.passwordResetTokensTable.deleteMany({ where: (table, { eq }) => { return eq(table.ownerId, userId); }  })
   }



   async deleteRefreshTokens(userId: UserIdType): Promise<void> {
      await this.refreshTokensTable.deleteMany({ where: (table, { eq }) => { return eq(table.ownerId, userId); } });
   }


   //! VALUES FROM THIS REPOSITORY CONTAINS CONFIDENTIAL INFORMATION THAT SHOULD NOT BE RETURNED TO THE FRONTEND (returned object contains passwordHash)
   async getUserPassword(unverifiedUserInformation: UnverifiedUserInformationType): Promise<PasswordHashType> {
      const [record] = await this.passwordsTable.find({
         where: (table, { eq }) => { 
            if("id" in unverifiedUserInformation) { return eq(table.id, unverifiedUserInformation.id); }
            else if("name" in unverifiedUserInformation) { return eq(table.name, unverifiedUserInformation.name); }
            else if("email" in unverifiedUserInformation) { return eq(table.email, unverifiedUserInformation.email); }
            else { throw new AppErrorConflict("Cannot authenticate a client using the following information"); }
         },
         limit: 1,
      });
      if (!record) { throw new AppErrorNotFound(); }
      else { return record; }
   }



   async validateEmail(email: string): Promise<ValidatedEmailType> {
      const [record] = await this.emailsTable.find({
         where: (table, { eq }) => { return eq(table.email, email); },
         limit: 1
      })
      if(!record) { throw new AppErrorNotFound(); }
      else { return record; }
   }
}