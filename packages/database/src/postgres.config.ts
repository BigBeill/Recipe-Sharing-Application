import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { postgresCredentials } from "./credentials";

const postgresConnectionPool = new Pool(postgresCredentials);

postgresConnectionPool.on("error", (error) => {
   console.error("PostgreSQL pool client error:", error.message);
});

export const database = drizzle({ client: postgresConnectionPool });

export async function verifyDatabaseConnection() {
   const client = await postgresConnectionPool.connect();
   client.release();
   console.log("Connected to PostgreSQL");
}

export async function closeDatabaseConnection() {
  await postgresConnectionPool.end();
}