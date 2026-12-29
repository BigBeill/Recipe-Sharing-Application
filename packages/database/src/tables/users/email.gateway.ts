import { sql } from "drizzle-orm"
import { usersTable } from "./users.table"
import { EmailSelectSchema, EmailUpdateSchema } from "./users.schema";
import { IncomingDataRule, OutgoingDataRule, TableGatewayDynamic } from "../../tableGateway";

//! Nothing here should ever reach the client, any repo setup to use this must be protected for authentication use only
//! DLP should be setup to prevent any objects branded as "email" do not get sent to client
export class EmailsTableGateway extends TableGatewayDynamic<
   typeof usersTable,
   typeof EmailSelectSchema,
   never,
   typeof EmailUpdateSchema
> {
   protected readonly table = usersTable;

   protected readonly readAccessRule = () => { return sql`true`; }
   protected readonly writeAccessRule = () => { return sql`false`; }
   protected readonly deleteAccessRule = () => { return sql`false`; }

   protected readonly selectSchema = EmailSelectSchema;
   protected readonly insertSchema = undefined;
   protected readonly updateSchema = EmailUpdateSchema;

   protected readonly selectMiddleware: OutgoingDataRule<typeof EmailSelectSchema, typeof EmailSelectSchema> =  async (outgoingObject) => { 
      return outgoingObject;
   }
   protected readonly insertMiddleware = undefined;
   protected readonly updateMiddleware: IncomingDataRule<typeof usersTable, typeof EmailUpdateSchema> = async (incomingObject) => {
      return incomingObject;
   }
}