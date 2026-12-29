import { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or, sql, type InferInsertModel, type SQL } from "drizzle-orm";
import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import z from "zod";
import { database } from "./postgres.config";
import { UserIdType } from "./tables";
import { PaginatedListType } from "./global.schemas";

type BaseTable = PgTable & { id: PgColumn };
type IdOf<T extends PgTable> = T extends { id: PgColumn } ? T["id"]["_"]["data"] : never;

const operators = { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or, sql };
type Query<T extends PgTable> = (table: T, op: typeof operators) => SQL | undefined;
type FindOptions<T extends PgTable> = {
   where?: Query<T>;
   orderBy?: Query<T>;
   limit?: number;
   offset?: number;
   includeCount?: boolean;
};

export type AccessRule = () => SQL | Promise<SQL | undefined>;
export type AuthenticationType = { clientId?: UserIdType, getFriendIdList?: () => Promise<UserIdType[]> };

export abstract class TableGateway<
   Table extends PgTable,
   SelectSchema extends z.ZodType,
> {
   protected abstract readonly table: Table;

   protected abstract readonly readAccessRule: AccessRule;

   protected abstract readonly selectSchema: SelectSchema;

   protected readonly clientId: UserIdType | undefined;
   protected readonly getFriendIdList:  (() => Promise<UserIdType[]>);

   constructor(authenticationObject?: AuthenticationType) {
      this.clientId = authenticationObject?.clientId ?? undefined;
      this.getFriendIdList = authenticationObject?.getFriendIdList ?? (async () => []) ;
   }

   protected async resolveAccess(rule: AccessRule): Promise<SQL> {
      const condition = await rule();
      if (!condition) { throw new Error("Access rule returned no condition"); }
      return condition;
   }

   find(options: FindOptions<Table> & { includeCount: true }): Promise<PaginatedListType<z.infer<SelectSchema>>>;
   find(options?: FindOptions<Table> & { includeCount?: false }): Promise<z.infer<SelectSchema>[]>;
   async find(findOptions: FindOptions<typeof this.table> = {}): Promise<z.infer<SelectSchema>[] | PaginatedListType<z.infer<SelectSchema>>> {
      const { where, orderBy, limit = 50, offset = 0, includeCount = false } = findOptions
      const order = orderBy?.(this.table, operators) ?? [];
      const canRead = await this.resolveAccess(this.readAccessRule);
      const recordList = await database
         .select()
         .from(this.table as PgTable)
         .where(and(canRead, where?.(this.table, operators)))
         .orderBy(...[order].flat())
         .offset(offset)
         .limit(limit);
      const resolvedRecordList = await this.selectSchema.array().parse(recordList);
      if(!includeCount) { return resolvedRecordList; }
      else { 
         const totalCount = await database.$count(this.table, and(canRead, where?.(this.table, operators)));
         return { itemList: resolvedRecordList, itemCount: totalCount, firstItemIndex: offset }
      }
   }

   async get(id: IdOf<Table>): Promise<z.infer<SelectSchema>> {
      if (!("id" in this.table)) { throw new Error("This table has no dedicated { id } field, use .find() instead"); }
      const idColumn = this.table.id as PgColumn;
      const [record] = await this.find({ where: (table, { eq }) => { return eq(idColumn, id) }, limit: 1 });
      if (!record) { throw new Error("Record not found or access denied"); }
      return record;
   }
}



export type InsertDefaultValuesRule<Table extends BaseTable> = () => Partial<InferInsertModel<Table>>;

export abstract class TableGatewayDynamic<
   Table extends BaseTable,
   SelectSchema extends z.ZodType,
   InsertSchema extends z.ZodType = never,
   UpdateSchema extends z.ZodType = never,
> extends TableGateway<
   Table,
   SelectSchema
>{

   protected abstract readonly writeAccessRule: AccessRule;
   protected abstract readonly deleteAccessRule: AccessRule;

   protected abstract readonly insertSchema: InsertSchema | undefined;
   protected abstract readonly updateSchema: UpdateSchema | undefined;

   protected abstract readonly insertDefaultValues: InsertDefaultValuesRule<Table> | undefined;

   async insert(values: z.input<InsertSchema>): Promise<z.infer<SelectSchema>> {
      if (!this.insertSchema) { throw new Error("this table cannot insert"); }
      const parsed = this.insertSchema.parse(values) as Record<string, unknown>;
      const newRecord = {
         ...parsed,
         ...this.insertDefaultValues ? this.insertDefaultValues() : { },
      }
      const recordList = await database
         .insert(this.table as BaseTable)
         .values(newRecord)
         .returning() as Record<string, unknown>[];
      return (this.selectSchema.array().parse(recordList))[0];
   }

   async updateOne(objectId: IdOf<Table>, incomingObject: z.input<UpdateSchema>): Promise<z.infer<SelectSchema>> {
      if (!this.updateSchema) { throw new Error("This table can't be updated"); }
      const parsed = this.updateSchema.parse(incomingObject) as Record<string, unknown>
      const writeAccess = await this.resolveAccess(this.writeAccessRule);
      const recordList = await database
         .update(this.table as BaseTable)
         .set(parsed)
         .where(and(writeAccess, eq(this.table.id, objectId)))
         .returning();
      if (recordList.length === 0) { throw new Error("Record not found or access denied"); }
      else { return (this.selectSchema.array().parse(recordList))[0] }
   }

   async updateMany({ where }: FindOptions<typeof this.table> = {}, values: z.input<UpdateSchema>): Promise<z.infer<SelectSchema>[]>{
      if (!this.updateSchema) { throw new Error("This table can't be updated"); }
      const parsed = this.updateSchema.parse(values) as Record<string, unknown>;
      const writeAccess = await this.resolveAccess(this.writeAccessRule);
      const recordList = await database
         .update(this.table as BaseTable)
         .set(parsed)
         .where(and(writeAccess, where?.(this.table, operators)))
         .returning();
      if (recordList.length === 0) { throw new Error("Record not found or access denied"); }
      else { return this.selectSchema.array().parse(recordList); }
   }

   async deleteOne(id: IdOf<Table>): Promise<z.infer<SelectSchema>> {
      const deleteAccess = await this.resolveAccess(this.deleteAccessRule);
      const recordList = await database
         .delete(this.table)
         .where(and(deleteAccess, eq(this.table.id, id)))
         .returning() as Record<string, unknown>[];;
      if (recordList.length === 0) { throw  Error("Record not found or access denied"); }
      else { return (await this.selectSchema.array().parse(recordList))[0] }
   }

   async deleteMany({ where }: FindOptions<typeof this.table> = {}): Promise<void> {
      const deleteAccess = await this.resolveAccess(this.deleteAccessRule);
      await database
         .delete(this.table)
         .where(and(deleteAccess, where?.(this.table, operators)));
   }
}