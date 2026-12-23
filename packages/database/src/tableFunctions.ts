import { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or, type InferInsertModel, type InferSelectModel, type SQL } from "drizzle-orm";
import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import z from "zod";
import { database } from "./postgres.config";
import { UserIdType } from "./ids.types";

const UseUuidSchema = z.uuid();
type UseUuidType = z.infer<typeof UseUuidSchema>;

type Access = { clientId?: UserIdType; friendIds: Promise<UserIdType[]> };
type AccessRule = (access: Access) => SQL | Promise<SQL | undefined>;

export type BaseTable = PgTable & { id: PgColumn };
type TableRecord<T extends BaseTable> = InferSelectModel<T>;

const operators = { and, asc, desc, eq, gt, ilike, inArray, isNull, lt, ne, or };
type Query<T extends BaseTable> = (table: T, op: typeof operators) => SQL | undefined;

type FindOptions<T extends BaseTable> = {
   where?: Query<T>;
   orderBy?: Query<T>;
   limit?: number;
   offset?: number;
};

export type RepositoryPackageType<T extends BaseTable> = {
   table: T;
   readAccess: AccessRule;
   writeAccess?: AccessRule;
   deleteAccess?: AccessRule;
   selectSchema: z.ZodType;
   insertSchema?: z.ZodType;
   updateSchema?: z.ZodType;
   insertValues: (access: Access) => Partial<InferInsertModel<T>>;
};

export class tableFunctions<T extends BaseTable> {
   protected readonly repositoryPackage: RepositoryPackageType<T>;
   protected readonly clientId?: UserIdType = undefined;
   protected readonly getFriendIdList: () => Promise<UserIdType[]> = async () => [];
   private access(): Access { return { clientId: this.clientId, friendIds: this.getFriendIdList() }; }

   constructor(repositoryPackage: RepositoryPackageType<T>, overrideOptions?: { clientId?: UserIdType, getFriendsIdList?: () => Promise<UserIdType[]> }) {
      this.repositoryPackage = repositoryPackage;
      if (overrideOptions?.clientId != undefined) { this.clientId = overrideOptions.clientId; }
      if (overrideOptions?.getFriendsIdList) { this.getFriendIdList = overrideOptions?.getFriendsIdList; }
   }

   private toRecord(row: unknown) { return this.repositoryPackage.selectSchema.parse(row) as TableRecord<T>; }
   private async resolveAccess(rule: AccessRule): Promise<SQL> {
      const condition = await rule(this.access());
      if (!condition) { throw new Error("Access rule returned no condition"); }
      return condition;
   }

   async find({ where, orderBy, limit = 50, offset = 0 }: FindOptions<T> = {}): Promise<TableRecord<T>[]> {
      const readAccess = await this.resolveAccess(this.repositoryPackage.readAccess);
      const recordList = await database
         .select()
         .from(this.repositoryPackage.table as BaseTable)
         .where(and(readAccess, where?.(this.repositoryPackage.table, operators)))
         .orderBy(orderBy?.(this.repositoryPackage.table, operators) ?? asc(this.repositoryPackage.table.id))
         .offset(offset)
         .limit(limit);
      return recordList.map((record) => { return this.toRecord(record); })
   }

   async get(id: UseUuidType): Promise<TableRecord<T>> {
      const [record] = await this.find({ where: (table, { eq }) => { return eq(table.id, id) } });
      if (!record) { throw new Error(); }
      return record;
   }

   async insert(values: typeof this.repositoryPackage.insertSchema): Promise<TableRecord<T>> {
      if (!this.repositoryPackage.insertSchema) { throw new Error("this table cannot insert") }
      const draft = {
         ...(this.repositoryPackage.insertSchema.parse(values) as Record<string, unknown>),
         ...this.repositoryPackage.insertValues(this.access()),
      };
      const [record] = await database
         .insert(this.repositoryPackage.table as PgTable)
         .values(draft)
         .returning();
      return this.toRecord(record);
   }

   async update(id: UseUuidType, values: Partial<InferInsertModel<T>>): Promise<TableRecord<T>> {
      if (!this.repositoryPackage.updateSchema) { throw new Error("This table can't be updated"); }
      const writeAccess = await this.resolveAccess(this.repositoryPackage.writeAccess ?? this.repositoryPackage.readAccess);
      const [record] = await database
         .update(this.repositoryPackage.table as PgTable)
         .set(this.repositoryPackage.updateSchema.parse(values) as Record<string, unknown>)
         .where(and(writeAccess, eq(this.repositoryPackage.table.id, id)))
         .returning();
      if (!record) { throw new Error(); }
      else { return this.toRecord(record); }
   }

   async deleteOne({ where }: FindOptions<T> = {}): Promise<TableRecord<T>> {
      const deleteAccess = await this.resolveAccess(this.repositoryPackage.deleteAccess ?? this.repositoryPackage.writeAccess ?? this.repositoryPackage.readAccess);
      const [deleted] = await database
         .delete(this.repositoryPackage.table as PgTable)
         .where(and(deleteAccess, where?.(this.repositoryPackage.table, operators)))
         .returning() as Record<string, unknown>[];;
      if (!deleted) { throw  Error(); }
      else { return this.toRecord(deleted); }
   }

   async deleteMany({ where }: FindOptions<T> = {}): Promise<void> {
      const deleteAccess = await this.resolveAccess(this.repositoryPackage.deleteAccess ?? this.repositoryPackage.writeAccess ?? this.repositoryPackage.readAccess);
      await database
         .delete(this.repositoryPackage.table)
         .where(and(deleteAccess, where?.(this.repositoryPackage.table, operators)));
   }
}