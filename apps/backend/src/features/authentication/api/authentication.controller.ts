import { Elysia, status } from 'elysia';
import { authenticateMiddleware } from '../authentication.middleware';
import type { AuthenticationService } from '../application/authentication.service';
import { authorizeMiddleware } from '../../authorization/authorization.middleware';
import { AuthenticationTokensSchema } from '../domain/authentication.types';
import { UserIdSchema } from '@recipe-sharing-application/database';
import { LoginApiBodySchema } from './validators/login.validator';

export const authenticationController = new Elysia({ prefix: '/auth' })
   .use(authenticateMiddleware)
   .derive(({ scope }) => ({
      service: scope.resolve<AuthenticationService>('authenticationService'),
   }))
   .post( '/login', 
      async ({ body, cookie: { accessToken, refreshToken }, service }) => {
         const { name, password, rememberMe } = body;

         const authenticationResult = await service.login({ name, password, rememberMe });

         // * set cookies for the client
         accessToken.set({
            value: authenticationResult.tokens.accessToken,
            maxAge: 60 * 15 // 15 minutes in seconds
         });
         refreshToken.set({
            value: authenticationResult.tokens.refreshToken,
            ...(rememberMe && { maxAge: 60 * 60 * 24 * 30 }) // 30 days in seconds if rememberMe is true
         });

         return status(200, authenticationResult.clientId);
      },
      {
         body: LoginApiBodySchema,
         cookie: AuthenticationTokensSchema,
         response: { 200: UserIdSchema },
      }
   )



   .post( '/refresh',
      async ({ cookie: { accessToken, refreshToken }, service }) => {

         const authResult = await service.refresh(refreshToken.value);

         // * set cookies
         accessToken.set({
            value: authResult.tokens.accessToken,
            maxAge: 60 * 15 // 15 minutes in seconds
         });
         refreshToken.set({
            value: authResult.tokens.refreshToken,
            maxAge: 60 * 60 * 24 * 30 // 30 days in seconds
         });

         return status(200, { accessToken: authResult.tokens.accessToken });
      },
      {
         cookie:AuthenticationTokensSchema,
         response: { 200: AuthenticationTokensSchema.pick({ accessToken: true }) }
      }
   )



   .use(authorizeMiddleware)



   .get( '/status', 
      ({ authorization }) => {
         return status(200, authorization.clientId);
      },
      {
         response: { 200: UserIdSchema }
      }
   )



   .post( '/logout',
      async ({ cookie: { accessToken, refreshToken }, service }) => {
         await service.consumeRefreshToken(refreshToken.value);

         accessToken.remove();
         refreshToken.remove();

         return status(201);
      },
      {
         cookie: AuthenticationTokensSchema
      }
   )