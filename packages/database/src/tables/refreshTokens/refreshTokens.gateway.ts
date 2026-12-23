import { sql } from "drizzle-orm";
import { refreshTokensTable } from "./refreshTokens.table";
import { RefreshTokenInsertSchema, RefreshTokenSelectSchema } from "./refreshTokens.schema";
import tableGateway from "../../tableGateway";

export default class refreshTokensTableGateway extends tableGateway<typeof refreshTokensTable> {
   protected readonly table = refreshTokensTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule = () => { return sql `false`; }
   protected readonly deleteAccessRule = () => { return sql`true`; }

   protected readonly selectSchema = RefreshTokenSelectSchema;
   protected readonly insertSchema = RefreshTokenInsertSchema;
   protected readonly updateSchema = undefined;

   protected readonly insertValues = () => { return {}; }
}