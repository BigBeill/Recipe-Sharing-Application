import { defineConfig } from 'drizzle-kit';
import { credentials } from '../credentials';

export default defineConfig({
   dialect: "postgresql",
   schema: "./schemas",
   out: "./migrations",
   dbCredentials: credentials,
});