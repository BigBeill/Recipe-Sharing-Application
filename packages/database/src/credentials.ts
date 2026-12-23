import { z } from "zod";

const env = z.object({
   POSTGRES_HOST: z.string(),
   POSTGRES_PORT: z.coerce.number(),
   POSTGRES_USER: z.string(),
   POSTGRES_PASSWORD: z.string(),
   POSTGRES_DB: z.string(),
}).parse(process.env); // fails loudly at startup if anything is missing

export const credentials = {
   host: env.POSTGRES_HOST,
   port: env.POSTGRES_PORT,
   user: env.POSTGRES_USER,
   password: env.POSTGRES_PASSWORD,
   database: env.POSTGRES_DB,
};