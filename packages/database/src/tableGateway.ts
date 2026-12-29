import { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or, sql, type InferInsertModel, type InferSelectModel, type SQL } from "drizzle-orm";
import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import z from "zod";
import { database } from "./postgres.config";
import { UserIdType } from "./tables";
import { PaginatedListType } from "./global.schemas";

type BaseTable = PgTable & { id: PgColumn };
type IdOf<T extends PgTable> = T extends { id: PgColumn } ? T["id"]["_"]["data"] : never;

const operators = { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or };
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

export type OutgoingDataRule<SelectSchema, ResolvedSchema> = (recordList: z.infer<SelectSchema>[]) => Promise<z.input<ResolvedSchema>[]>;

export abstract class TableGateway<
   Table extends PgTable,
   SelectSchema extends z.ZodType,
   ResolvedSchema extends z.ZodType = SelectSchema,
> {
   protected abstract readonly table: Table;

   protected abstract readonly readAccessRule: AccessRule;

   protected abstract readonly selectSchema: SelectSchema;
   protected readonly resolvedSchema: ResolvedSchema | undefined = undefined;

   protected readonly clientId: UserIdType | undefined;
   protected readonly getFriendIdList:  (() => Promise<UserIdType[]>);

   protected abstract readonly selectMiddleware: OutgoingDataRule<SelectSchema, ResolvedSchema> | undefined;

   constructor(authenticationObject?: AuthenticationType) {
      this.clientId = authenticationObject?.clientId ?? undefined;
      this.getFriendIdList = authenticationObject?.getFriendIdList ?? (async () => []) ;
   }

   protected async resolveAccess(rule: AccessRule): Promise<SQL> {
      const condition = await rule();
      if (!condition) { throw new Error("Access rule returned no condition"); }
      return condition;
   }

   protected async resolveResponse(recordList: Record<string, unknown>[]): Promise<z.infer<ResolvedSchema>[]> {
      const middleware = this.selectMiddleware ?? (async (recordList) => { return recordList });
      const resolvingSchema = this.resolvedSchema ?? this.selectSchema;
      const verifiedList = this.selectSchema.array().parse(recordList);
      const fixedArray = await middleware(verifiedList);
      return resolvingSchema.array().parse(fixedArray) as z.infer<ResolvedSchema>[];
   }

   find(options: FindOptions<Table> & { includeCount: true }): Promise<PaginatedListType<z.infer<ResolvedSchema>>>;
   find(options?: FindOptions<Table> & { includeCount?: false }): Promise<z.infer<ResolvedSchema>[]>;
   async find(findOptions: FindOptions<typeof this.table> = {}): Promise<z.infer<ResolvedSchema>[] | PaginatedListType<z.infer<ResolvedSchema>>> {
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
      const resolvedRecordList = await this.resolveResponse(recordList);
      if(!includeCount) { return resolvedRecordList; }
      else { 
         const totalCount = await database.$count(this.table, and(canRead, where?.(this.table, operators)));
         return { itemList: resolvedRecordList, itemCount: totalCount, firstItemIndex: offset }
      }
   }

   async get(id: IdOf<Table>): Promise<z.infer<ResolvedSchema>> {
      if (!("id" in this.table)) { throw new Error("This table has no dedicated { id } field, use .find() instead"); }
      const idColumn = this.table.id as PgColumn;
      const [record] = await this.find({ where: (table, { eq }) => { return eq(idColumn, id) }, limit: 1 });
      if (!record) { throw new Error("Record not found or access denied"); }
      return record;
   }
}



type BaseOwnedSchema<T extends BaseTable> = z.ZodType<{ id: IdOf<T> }>;
export type IncomingDataRule<Table extends BaseTable, IncomingSchema> = (incomingObject: z.infer<IncomingSchema>) => Promise<Partial<InferInsertModel<Table>>>;

export abstract class TableGatewayDynamic<
   Table extends BaseTable,
   SelectSchema extends BaseOwnedSchema<Table>,
   InsertSchema extends z.ZodType = never,
   UpdateSchema extends BaseOwnedSchema<Table> = never,
   ResolvedSchema extends BaseOwnedSchema<Table> = SelectSchema,
> extends TableGateway<
   Table,
   SelectSchema,
   ResolvedSchema
>{

   protected abstract readonly writeAccessRule: AccessRule;
   protected abstract readonly deleteAccessRule: AccessRule;

   protected abstract readonly insertSchema: InsertSchema | undefined;
   protected abstract readonly updateSchema: UpdateSchema | undefined;

   protected abstract readonly insertMiddleware: IncomingDataRule<Table, InsertSchema> | undefined;
   protected abstract readonly updateMiddleware: IncomingDataRule<Table, UpdateSchema> | undefined;

   async insert(values: z.input<InsertSchema>): Promise<z.infer<ResolvedSchema>> {
      if (!this.insertSchema || !this.insertMiddleware) { throw new Error("this table cannot insert"); }
      const parsed = this.insertSchema.parse(values) as z.infer<typeof this.insertSchema>;
      const middleware = this.insertMiddleware ?? ((incomingObject) => { return incomingObject as Partial<InferInsertModel<Table>> });
      const recordList = await database
         .insert(this.table as BaseTable)
         .values(await middleware(parsed))
         .returning() as Record<string, unknown>[];
      return (await this.resolveResponse(recordList))[0];
   }

   async updateOne(incomingObject: z.input<UpdateSchema>): Promise<z.infer<ResolvedSchema>> {
      if (!this.updateSchema) { throw new Error("This table can't be updated"); }
      const parsed = this.updateSchema.parse(incomingObject) as z.output<UpdateSchema>;
      const middleware = this.updateMiddleware ?? ((incomingObject) => { return incomingObject as Partial<InferInsertModel<Table>> });
      const writeAccess = await this.resolveAccess(this.writeAccessRule);
      const recordList = await database
         .update(this.table as BaseTable)
         .set(await middleware(parsed))
         .where(and(writeAccess, eq(this.table.id, parsed.id)))
         .returning();
      if (recordList.length === 0) { throw new Error("Record not found or access denied"); }
      else { return (await this.resolveResponse(recordList))[0] }
   }

   async updateMany({ where }: FindOptions<typeof this.table> = {}, values: z.input<UpdateSchema>): Promise<z.infer<ResolvedSchema>[]>{
      if (!this.updateSchema || !this.updateMiddleware) { throw new Error("This table can't be updated"); }
      const parsed = this.updateSchema.parse(values) as z.output<UpdateSchema>;
      const middleware = this.updateMiddleware ?? ((incomingSchema) => { return incomingSchema as Partial<InferInsertModel<Table>> });
      const writeAccess = await this.resolveAccess(this.writeAccessRule);
      const recordList = await database
         .update(this.table as BaseTable)
         .set(middleware(parsed))
         .where(and(writeAccess, where?.(this.table, operators)))
         .returning();
      if (recordList.length === 0) { throw new Error("Record not found or access denied"); }
      else { return this.resolveResponse(recordList); }
   }

   async deleteOne(id: IdOf<Table>): Promise<z.infer<ResolvedSchema>> {
      const deleteAccess = await this.resolveAccess(this.deleteAccessRule);
      const recordList = await database
         .delete(this.table)
         .where(and(deleteAccess, eq(this.table.id, id)))
         .returning() as Record<string, unknown>[];;
      if (recordList.length === 0) { throw  Error("Record not found or access denied"); }
      else { return (await this.resolveResponse(recordList))[0] }
   }

   async deleteMany({ where }: FindOptions<typeof this.table> = {}): Promise<void> {
      const deleteAccess = await this.resolveAccess(this.deleteAccessRule);
      await database
         .delete(this.table)
         .where(and(deleteAccess, where?.(this.table, operators)));
   }
}