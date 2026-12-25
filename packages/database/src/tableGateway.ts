import { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or, type InferInsertModel, type InferSelectModel, type SQL } from "drizzle-orm";
import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import z from "zod";
import { database } from "./postgres.config";
import { UserIdType } from "./tables";

type BaseTable = PgTable & { id: PgColumn };
type IdOf<T extends BaseTable> = T["id"]["_"]["data"];

const operators = { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or };
type Query<T extends PgTable> = (table: T, op: typeof operators) => SQL | undefined;

type Access = { clientId?: UserIdType; getFriendIdList: () => Promise<UserIdType[]> };
export type AccessRule = (access: Access) => SQL | Promise<SQL | undefined>;

export type InsertValuesRule<T extends BaseTable> = (clientId: UserIdType | undefined) => Partial<InferInsertModel<T>>;

type FindOptions<T extends PgTable> = {
   where?: Query<T>;
   orderBy?: Query<T>;
   limit?: number;
   offset?: number;
};

export type AuthenticatedValuesType = { clientId?: UserIdType, getFriendIdList?: () => Promise<UserIdType[]> };

export default abstract class TableGateway<
   Table extends BaseTable,
   SelectSchema extends z.ZodType,
   InsertSchema extends z.ZodType | undefined,
   UpdateSchema extends z.ZodType | undefined,
> {
   protected abstract readonly table: Table;

   protected abstract readonly readAccessRule: AccessRule;
   protected abstract readonly writeAccessRule: AccessRule | undefined;
   protected abstract readonly deleteAccessRule: AccessRule | undefined;

   protected abstract readonly selectSchema: SelectSchema
   protected abstract readonly insertSchema: InsertSchema;
   protected abstract readonly updateSchema: UpdateSchema;

   protected abstract readonly insertValues: InsertValuesRule<Table> | undefined;

   protected readonly clientId: UserIdType | undefined;
   protected readonly getFriedIdList:  (() => Promise<UserIdType[]>);

   constructor(authenticationValues?: AuthenticatedValuesType) {
      this.clientId = authenticationValues?.clientId ?? undefined;
      this.getFriedIdList = authenticationValues?.getFriendIdList ?? (async () => []) ;
   }

   private async resolveAccess(rule: AccessRule): Promise<SQL> {
      const condition = await rule({ clientId: this.clientId, getFriendIdList: this.getFriedIdList });
      if (!condition) { throw new Error("Access rule returned no condition"); }
      return condition;
   }

   async find(findOptions: FindOptions<typeof this.table> = {}): Promise<z.infer<SelectSchema>[]> {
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

   async get(id: IdOf<Table>): Promise<z.infer<SelectSchema>> {
      const [record] = await this.find({ where: (table, { eq }) => { return eq(table.id, id) }, limit: 1 });
      if (!record) { throw new Error("Record not found or access denied"); }
      return record;
   }

   async insert(values: z.input<typeof this.insertSchema>): Promise<z.infer<SelectSchema>> {
      if (!this.insertSchema || !this.insertValues) { throw new Error("this table cannot insert"); }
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

   async updateOne(id: IdOf<Table>, values: z.input<UpdateSchema>): Promise<z.infer<SelectSchema>> {
      if (!this.updateSchema) { throw new Error("This table can't be updated"); }
      const writeAccess = await this.resolveAccess(this.writeAccessRule ?? this.readAccessRule);
      const [record] = await database
         .update(this.table as BaseTable)
         .set(this.updateSchema.parse(values)as Record<string, unknown>)
         .where(and(writeAccess, eq(this.table.id, id)))
         .returning();
      if (!record) { throw new Error("Record not found or access denied"); }
      else { return this.selectSchema.parse(record); }
   }

   async updateMany({ where }: FindOptions<typeof this.table> = {}, values: z.input<UpdateSchema>): Promise<z.infer<SelectSchema>[]>{
      if (!this.updateSchema) { throw new Error("This table can't be updated"); }
      const writeAccess = await this.resolveAccess(this.writeAccessRule ?? this.readAccessRule);
      const recordList = await database
         .update(this.table as BaseTable)
         .set(this.updateSchema.parse(values)as Record<string, unknown>)
         .where(and(writeAccess, where?.(this.table, operators)))
         .returning();
      if (recordList.length === 0) { throw new Error("Record not found or access denied"); }
      else { return recordList.map((record) => { return this.selectSchema.parse(record); }) }
   }

   async deleteOne(id: IdOf<Table>): Promise<z.infer<SelectSchema>> {
      const deleteAccess = await this.resolveAccess(this.deleteAccessRule ?? this.writeAccessRule ?? this.readAccessRule);
      const [record] = await database
         .delete(this.table)
         .where(and(deleteAccess, eq(this.table.id, id)))
         .returning() as Record<string, unknown>[];;
      if (!record) { throw  Error("Record not found or access denied"); }
      else { return this.selectSchema.parse(record); }
   }

   async deleteMany({ where }: FindOptions<typeof this.table> = {}): Promise<void> {
      const deleteAccess = await this.resolveAccess(this.deleteAccessRule ?? this.writeAccessRule ?? this.readAccessRule);
      await database
         .delete(this.table)
         .where(and(deleteAccess, where?.(this.table, operators)));
   }
}



export abstract class StaticTableGateway<
   Table extends PgTable,
   SelectSchema extends z.ZodType
> {
   protected abstract readonly table: Table;
   protected abstract readonly selectSchema: SelectSchema;

   async find(findOptions: FindOptions<typeof this.table> = {}): Promise<z.infer<SelectSchema>[]> {
      const { where, orderBy, limit = 50, offset = 0 } = findOptions;
      const order = orderBy?.(this.table, operators) ?? [];
      const recordList = await database
         .select()
         .from(this.table as PgTable)
         .where(where?.(this.table, operators))
         .orderBy(...[order].flat())
         .offset(offset)
         .limit(limit);
      return recordList.map((record) => { return this.selectSchema.parse(record); })
   }

   async get(id: number): Promise<z.infer<SelectSchema>> {
      if (!("id" in this.table)) { throw new Error("This table has no dedicated { id } field, use .find() instead"); }
      const idColumn = this.table.id as PgColumn;
      const [record] = await this.find({ where: (table, { eq }) => { return eq(idColumn, id) }, limit: 1 });
      if (!record) { throw new Error("Record not found or access denied"); }
      return record;
   }
}