import { z } from "zod";

const env = z.object({
   POSTGRES_HOST: z.string(),
   POSTGRES_PORT: z.coerce.number(),
   POSTGRES_USER: z.string(),
   POSTGRES_PASSWORD: z.string(),
   POSTGRES_DB: z.string(),

   BUCKET_URL: z.string(),
   BUCKET_REGION: z.string(),
   BUCKET_NAME: z.string(),
   BUCKET_ACCESS_KEY_ID: z.string(),
   BUCKET_SECRET_ACCESS_KEY: z.string(),
}).parse(process.env); // fails loudly at startup if anything is missing

export const postgresCredentials = {
   host: env.POSTGRES_HOST,
   port: env.POSTGRES_PORT,
   user: env.POSTGRES_USER,
   password: env.POSTGRES_PASSWORD,
   database: env.POSTGRES_DB,
};

export const railwayCredentials = {
   endpoint: env.BUCKET_URL,
   bucket: env.BUCKET_NAME,
   accessKeyId: env.BUCKET_ACCESS_KEY_ID,
   secretAccessKey: env.BUCKET_SECRET_ACCESS_KEY,
}