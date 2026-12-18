import { defineConfig } from 'drizzle-kit';
import { credentials } from './src/credentials';

export default defineConfig({
   dialect: "postgresql",
   schema: "./src/schemas/*.ts",
   out: "./migrations",
   dbCredentials: credentials,
});