import { verifyPassword } from "../../../common/utils/password";
import { sendPasswordResetEmail } from '../../../externalResources/email/email.service';
import { randomBytes } from 'node:crypto';
import { generateRefreshToken, signAccessToken } from '../tokenSigner';
import { UnverifiedUserInformationSchema, type AuthenticationRepository, type UnverifiedUserInformationType } from "../infrastructure/authentication.repository";
import { graceCache } from "../lib/refreshTokenGraceCache";
import { AppErrorUnauthorized } from "../../../global/departingData/errorClasses";
import { AuthenticationResponseSchema, AuthenticationResponseType, RefreshTokenType } from "../domain/authentication.types";
import { PasswordResetTokenInsertSchema, RefreshTokenInsertSchema } from "@recipe-sharing-application/database/validation";
import { UserIdType } from "@recipe-sharing-application/database";
import z from "zod"

type TypeBuildAuthResultOptions = { cachedRefreshToken: string; expiresAt?: undefined; } | { cachedRefreshToken?: undefined; expiresAt: Date };
const AuthenticatedClientIdSchema = z.uuid().brand<"authenticatedClientId">();
type AuthenticatedClientIdType = z.infer<typeof AuthenticatedClientIdSchema>;

interface LoginParams {
   name: string, 
   password: string, 
   rememberMe?: boolean,
}

export class AuthenticationService {
   private readonly repository: AuthenticationRepository;

   constructor({ authenticationRepository }: { 
      authenticationRepository: AuthenticationRepository,
   }) {
      this.repository = authenticationRepository;
   }



   async authenticate(unverifiedUserInformation: UnverifiedUserInformationType, password: string): Promise<AuthenticatedClientIdType> {
      const userPasswordRecord = await this.repository.getUserPassword(unverifiedUserInformation);
      const validPassword = await verifyPassword(password, userPasswordRecord.passwordHash);
      if(!validPassword) { throw new AppErrorUnauthorized() }
      else { return AuthenticatedClientIdSchema.parse(userPasswordRecord.id); }
   }



   async buildAuthenticationResponse(clientId: AuthenticatedClientIdType, options: TypeBuildAuthResultOptions): Promise<AuthenticationResponseType> {
      const accessToken = await signAccessToken(clientId);

      return AuthenticationResponseSchema.parse({
         clientId, 
         tokens: {
            accessToken,
            refreshToken: options.cachedRefreshToken ?? (await this.createRefreshToken(clientId, options.expiresAt)),
         }
      });
   }



   // function that removes all tokens from a database for a specific user. refresh tokens, reset tokens, other I add down the road. Make user sign in and request everything from scratch.
   async cleanSavedTokens(ownerId: UserIdType): Promise<void> {
      const results = await Promise.allSettled([
         this.repository.deletePasswordResetTokens(ownerId),
         this.repository.deleteRefreshTokens(ownerId),
      ]);

      const failures = results.filter((result): result is PromiseRejectedResult => result.status === "rejected");
      
      if (failures.length > 0) {
         for (const failure of failures) {
            console.error(`token cleanup failed for userId ${ownerId}:`, failure.reason);
         }
         throw new Error(`token cleanup failed for userId ${ownerId}`);
      }
   }



   async consumePasswordResetToken(resetToken: string): Promise<string> {
      const tokenHash = new Bun.CryptoHasher("sha256").update(resetToken).digest("hex");
      const tokenRecord = await this.repository.consumePasswordResetToken(tokenHash);
      return tokenRecord.ownerId;
   }


   async consumeRefreshToken(resetToken: string): Promise<string> {
      const tokenHash = new Bun.CryptoHasher("sha256").update(resetToken).digest("hex");
      const tokenRecord = await this.repository.consumeRefreshToken(tokenHash);
      return tokenRecord.ownerId;
   }



   async createRefreshToken(clientId: string, expiresAt?: Date): Promise<RefreshTokenType> {
      const refreshToken = generateRefreshToken();
      const tokenHash = new Bun.CryptoHasher("sha256").update(refreshToken).digest("hex");
      return this.repository.createRefreshToken(
         RefreshTokenInsertSchema.parse({
            ownerId: clientId,
            tokenHash,
            expiresAt: expiresAt ?? new Date(Date.now())
         })
      );
   }



   async login(params: LoginParams): Promise<AuthenticationResponseType> {
      const { name, password, rememberMe } = params;

      const authenticatedClientId = await this.authenticate(UnverifiedUserInformationSchema.parse({ name: name }), password);

      const oneDay = 1000  * 60 * 60 * 24 // 1 day in milliseconds

      const expiresAt = new Date(Date.now() + (rememberMe ? oneDay * 30 : oneDay ));
      return this.buildAuthenticationResponse(authenticatedClientId, { expiresAt });
   }



   async refresh(refreshToken: string): Promise<AuthenticationResponseType> {

      const hashedToken = new Bun.CryptoHasher("sha256").update(refreshToken).digest("hex");
      try {
         const refreshTokenRecord = await this.repository.consumeRefreshToken(hashedToken);
         const authenticatedClientId = AuthenticatedClientIdSchema.parse(refreshTokenRecord.ownerId);
         
         const authenticationResponse = await this.buildAuthenticationResponse(authenticatedClientId, { expiresAt: refreshTokenRecord.expiresAt });
         graceCache.set(hashedToken, authenticationResponse.tokens.refreshToken, refreshTokenRecord.ownerId, 5_000);
         return authenticationResponse;
      }
      catch {
         const withinGrace = graceCache.get(hashedToken);
         if (!withinGrace) { throw new AppErrorUnauthorized(); }
         else { 
            const authenticatedClientId = AuthenticatedClientIdSchema.parse(withinGrace.userId);
            return this.buildAuthenticationResponse(authenticatedClientId, { cachedRefreshToken: withinGrace.token }); 
         }
      }
   }



   async requestPasswordReset(email: string): Promise<void> {
      const halfHour = 1000 * 60 * 30 // 30 min in milliseconds
      
      const emailRecord = await this.repository.validateEmail(email);
      await this.cleanSavedTokens(emailRecord.id);

      const passwordResetToken = randomBytes(32).toString('hex');
      const tokenHash = new Bun.CryptoHasher("sha256").update(passwordResetToken).digest("hex");
      await this.repository.createPasswordResetToken(
         PasswordResetTokenInsertSchema.parse({
            ownerId: emailRecord.id,
            tokenHash,
            expiresAt: new Date(Date.now() + halfHour)
         })
      );

      sendPasswordResetEmail(email, passwordResetToken);
   }



}