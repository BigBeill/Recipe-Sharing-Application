import { and, asc, eq, type InferInsertModel, type InferSelectModel, type SQL } from "drizzle-orm";
import { PgColumn, PgTable } from "drizzle-orm/pg-core";
import z from "zod";
import { database } from "./postgres.config";
import { UserIdType } from "./ids.types";

const UseUuidSchema = z.uuid();
type UseUuidType = z.infer<typeof UseUuidSchema>;

type FindOptions = { where?: SQL; orderBy?: SQL; limit?: number; offset?: number };

type Access = { clientId?: UserIdType; friendIds: Promise<UserIdType[]> };

type BaseTable = PgTable & { id: PgColumn };
type TableRecord<T extends BaseTable> = InferSelectModel<T>;

export type RepositoryTablePackageType<T extends BaseTable> = {
   table: T;
   readAccess: (access: Access) => SQL;
   writeAccess: (access: Access) => SQL;
   deleteAccess?: (Access: Access) => SQL;
   selectSchema: z.ZodType;
   insertSchema: z.ZodType;
   updateSchema?: z.ZodType;
   insertValues: (access: Access) => Partial<InferInsertModel<T>>;
};

export abstract class RepositoryTableFunctions<T extends BaseTable> {
   protected abstract readonly tablePackage: RepositoryTablePackageType<T>;
   protected readonly clientId?: UserIdType = undefined;
   protected readonly getFriendIdList: () => Promise<UserIdType[]> = async () => [];
   private access(): Access { return { clientId: this.clientId, friendIds: this.getFriendIdList() }; }
   private toRecord(row: unknown) { return this.tablePackage.selectSchema.parse(row) as TableRecord<T>; }

   async findMany({ where, orderBy, limit = 50, offset = 0 }: FindOptions = {}): Promise<TableRecord<T>[]> {
      const recordList = await database
         .select()
         .from(this.tablePackage.table as BaseTable)
         .where(and( this.tablePackage.readAccess(this.access()), where))
         .orderBy(orderBy ?? asc(this.tablePackage.table.id))
         .offset(offset)
         .limit(limit);
      return recordList.map((record) => { return this.toRecord(record); })
   }

   async findOne(id: UseUuidType): Promise<TableRecord<T>> {
      const [record] = await this.findMany({ where: eq(this.tablePackage.table.id, id), limit: 1 });
      if (!record) { throw new Error(); }
      return record;
   }

   async insertOne(values: Partial<InferInsertModel<T>>): Promise<TableRecord<T>> {
      const draft = {
         ...(this.tablePackage.insertSchema.parse(values) as Record<string, unknown>),
         ...this.tablePackage.insertValues(this.access()),
      };
      const [record] = await database
         .insert(this.tablePackage.table as PgTable)
         .values(draft)
         .returning();
      return this.toRecord(record);
   }

   async updateOne(id: UseUuidType, values: Partial<InferInsertModel<T>>): Promise<TableRecord<T>> {
      if (!this.tablePackage.updateSchema) { throw new Error("This table can't be updated"); }
      const [record] = await database
         .update(this.tablePackage.table as PgTable)
         .set(this.tablePackage.updateSchema.parse(values) as Record<string, unknown>)
         .where(and(this.tablePackage.writeAccess(this.access()), eq(this.tablePackage.table.id, id)))
         .returning();
      if (!record) { throw new Error(); }
      else { return this.toRecord(record); }
   }

   async deleteOne(id: UseUuidType): Promise<void> {
      const canDelete = this.tablePackage.deleteAccess ?? this.tablePackage.writeAccess;

      const [deleted] = await database
         .delete(this.tablePackage.table as PgTable)
         .where(and(canDelete(this.access()), eq(this.tablePackage.table.id, id)))
         .returning({ id: this.tablePackage.table.id });
      if (!deleted) { throw new Error(); }
   }

   async deleteMany(where: SQL): Promise<void> {
      const canDelete = this.tablePackage.deleteAccess ?? this.tablePackage.writeAccess;
      await database.delete(this.tablePackage.table).where(and(canDelete(this.access()), where));
   }
}