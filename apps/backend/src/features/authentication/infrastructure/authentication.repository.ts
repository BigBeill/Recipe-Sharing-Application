import { AppErrorConflict, AppErrorNotFound } from "../../../global/departingData/errorClasses";
import { database, UserIdSchema, UserIdType } from "@recipe-sharing-application/database";
import { passwordResetTokensTable, refreshTokensTable, usersTable } from "@recipe-sharing-application/database/schemas";
import { eq, and, gt } from "drizzle-orm";
import { PasswordHashType, PasswordResetTokenDraft, PasswordResetTokenType, RefreshTokenDraft, RefreshTokenType, ValidatedEmailType } from "../domain/authentication.types";
import { EmailSelectSchema, PasswordResetTokenInsertSchema, PasswordResetTokenSelectSchema, PasswordSelectSchema, RefreshTokenInsertSchema, RefreshTokenSelectSchema } from "@recipe-sharing-application/database/validation";
import z from "zod";


export const UnverifiedUserInformationSchema = z.union([
   z.object({ id: UserIdSchema }),
   z.object({ name: z.string() }),
   z.object({ email: z.string() }),
]).brand<"UnverifiedUserInformation">();
export type UnverifiedUserInformationType = z.infer<typeof UnverifiedUserInformationSchema>;



export class AuthenticationRepository {



   async consumePasswordResetToken(tokenHash: string): Promise<PasswordResetTokenType> {
      const table = passwordResetTokensTable;
      const [record] = await database
         .delete(table)
         .where(
            and(
               eq(table.tokenHash, tokenHash),
               gt(table.expiresAt, new Date())
            )
         )
         .returning({
            id: table.id,
            ownerId: table.ownerId,
         });
      if (!record) { throw new AppErrorNotFound(); }
      else { return PasswordResetTokenSelectSchema.parse(record); }
   }



   async consumeRefreshToken(tokenHash: string): Promise<RefreshTokenType> {
      const table = refreshTokensTable;
      const [record] = await database
         .delete(table)
         .where(
            and(
               eq(table.tokenHash, tokenHash),
               gt(table.expiresAt, new Date())
            )
         )
         .returning({
            id: table.id,
            ownerId: table.ownerId,
         });
      if (!record) { throw new AppErrorNotFound(); }
      else { return RefreshTokenSelectSchema.parse(record); }
   }



   async createPasswordResetToken(draft: PasswordResetTokenDraft): Promise<PasswordResetTokenType> {
      const table = passwordResetTokensTable;
      const parsedDraft = PasswordResetTokenInsertSchema.parse(draft);
      const [record] = await database
         .insert(table)
         .values(parsedDraft)
         .returning({
            id: table.id,
            ownerId: table.ownerId,
         });
      return PasswordResetTokenSelectSchema.parse(record);
   }



   async createRefreshToken(draft: RefreshTokenDraft): Promise<RefreshTokenType> {
      const table = refreshTokensTable;
      const validatedDraft = RefreshTokenInsertSchema.parse(draft);
      const [record] = await database
         .insert(table)
         .values(validatedDraft)
         .returning({ 
            id: table.id,
            ownerId: table.ownerId,
         });
      return RefreshTokenSelectSchema.parse(record);
   }



   async deletePasswordResetTokens(userId: UserIdType): Promise<void> {
      const table = passwordResetTokensTable;
      await database
         .delete(table)
         .where(
            eq(table.ownerId, userId)
         );
      return;
   }



   async deleteRefreshTokens(userId: UserIdType): Promise<void> {
      const table = refreshTokensTable;
      await database
         .delete(table)
         .where(
            eq(table.ownerId, userId)
         );
      return;
   }


   //! VALUES FROM THIS REPOSITORY CONTAINS CONFIDENTIAL INFORMATION THAT SHOULD NOT BE RETURNED TO THE FRONTEND (returned object contains passwordHash)
   async getUserPassword(unverifiedUserInformation: UnverifiedUserInformationType): Promise<PasswordHashType> {
      const table = usersTable;

      function userLookupCondition(info: UnverifiedUserInformationType) {
         if ("id" in info) return eq(usersTable.id, info.id);
         if ("email" in info) return eq(usersTable.email, info.email);
         if ("name" in info) return eq(usersTable.name, info.name);
         throw new AppErrorConflict("Invalid resource provided for password lookup");
      }

      const [record] = await database
         .select({
            id: table.id,
            passwordHash: table.passwordHash,
         })
         .from(table)
         .where(userLookupCondition(unverifiedUserInformation));

      if(!record) { throw new AppErrorNotFound(); }
      else { return PasswordSelectSchema.parse(record); }
   }



   async validateEmail(email: string): Promise<ValidatedEmailType> {
      const table = usersTable;
      const [record] = await database
         .select({
            id: table.id,
            email: table.email,
         })
         .from(table)
         .where(
            eq(table.email, email.toLowerCase().trim())
         );
      if(!record) { throw new AppErrorNotFound(); }
      else { return EmailSelectSchema.parse(record); }
   }
}