import { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or, type InferInsertModel, type InferSelectModel, type SQL } from "drizzle-orm";
import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import z from "zod";
import { database } from "./postgres.config";
import { UserIdType } from "./tables";

type BaseTable = PgTable & { id: PgColumn };

const operators = { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or };
type Query<T extends BaseTable> = (table: T, op: typeof operators) => SQL | undefined;

type Access = { clientId?: UserIdType; friendIds: Promise<UserIdType[]> };
export type AccessRule = (access: Access) => SQL | Promise<SQL | undefined>;

export type InsertValuesRule<T extends BaseTable> = (clientId: UserIdType | undefined) => Partial<InferInsertModel<T>>;

type FindOptions<T extends BaseTable> = {
   where?: Query<T>;
   orderBy?: Query<T>;
   limit?: number;
   offset?: number;
};

export type AuthenticatedValuesType = { clientId?: UserIdType, getFriendsIdList?: () => Promise<UserIdType[]> };

export default abstract class tableGateway<T extends BaseTable> {
   protected abstract readonly table: T;

   protected abstract readonly readAccessRule: AccessRule;
   protected abstract readonly writeAccessRule: AccessRule | undefined;
   protected abstract readonly deleteAccessRule: AccessRule | undefined;

   protected abstract readonly selectSchema: z.ZodType;
   protected abstract readonly insertSchema: z.ZodType | undefined;
   protected abstract readonly updateSchema: z.ZodType | undefined;

   protected abstract readonly insertValues: InsertValuesRule<T>;

   protected readonly clientId: UserIdType | undefined;
   protected readonly getFriedIdList:  (() => Promise<UserIdType[]>);

   constructor(authenticationValues: AuthenticatedValuesType) {
      this.clientId = authenticationValues.clientId;
      this.getFriedIdList = authenticationValues.getFriendsIdList ?? (async () => []) ;
   }

   private async resolveAccess(rule: AccessRule): Promise<SQL> {
      const condition = await rule({ clientId: this.clientId, friendIds: this.getFriedIdList() });
      if (!condition) { throw new Error("Access rule returned no condition"); }
      return condition;
   }

   async find(findOptions: FindOptions<typeof this.table> = {}): Promise<z.infer<typeof this.selectSchema>[]> {
      const { where, orderBy, limit = 50, offset = 0 } = findOptions
      const canRead = await this.resolveAccess(this.readAccessRule);
      const recordList = await database
         .select()
         .from(this.table as BaseTable)
         .where(and(canRead, where?.(this.table, operators)))
         .orderBy(orderBy?.(this.table, operators) ?? asc(this.table.id))
         .offset(offset)
         .limit(limit);
      return recordList.map((record) => { return this.selectSchema.parse(record); })
   }

   async get(id: typeof this.table.id): Promise<z.infer<typeof this.selectSchema>> {
      const [record] = await this.find({ where: (table, { eq }) => { return eq(table.id, id) } });
      if (!record) { throw new Error(); }
      return record;
   }

   async insert(values: z.infer<typeof this.insertSchema>): Promise<z.infer<typeof this.selectSchema>> {
      if (!this.insertSchema) { throw new Error("this table cannot insert"); }
      const draft = {
         ...(this.insertSchema.parse(values) as Record<string, unknown>),
         ...this.insertValues(this.clientId),
      };
      const [record] = await database
         .insert(this.table as BaseTable)
         .values(draft)
         .returning();
      return this.selectSchema.parse(record);
   }

   async update(id: typeof this.table.id, values: z.infer<typeof this.updateSchema>): Promise<z.infer<typeof this.selectSchema>> {
      if (!this.updateSchema) { throw new Error("This table can't be updated"); }
      const writeAccess = await this.resolveAccess(this.writeAccessRule ?? this.readAccessRule);
      const [record] = await database
         .update(this.table as BaseTable)
         .set(this.updateSchema.parse(values)as Record<string, unknown>)
         .where(and(writeAccess, eq(this.table.id, id)))
         .returning();
      if (!record) { throw new Error(); }
      else { return this.selectSchema.parse(record); }
   }

   async deleteOne({ where }: FindOptions<typeof this.table> = {}): Promise<z.infer<typeof this.selectSchema>> {
      const deleteAccess = await this.resolveAccess(this.deleteAccessRule ?? this.writeAccessRule ?? this.readAccessRule);
      const [record] = await database
         .delete(this.table)
         .where(and(deleteAccess, where?.(this.table, operators)))
         .returning() as Record<string, unknown>[];;
      if (!record) { throw  Error(); }
      else { return this.selectSchema.parse(record); }
   }

   async deleteMany({ where }: FindOptions<typeof this.table> = {}): Promise<void> {
      const deleteAccess = await this.resolveAccess(this.deleteAccessRule ?? this.writeAccessRule ?? this.readAccessRule);
      await database
         .delete(this.table)
         .where(and(deleteAccess, where?.(this.table, operators)));
   }
}