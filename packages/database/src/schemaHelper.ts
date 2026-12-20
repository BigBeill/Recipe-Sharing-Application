import type { InferInsertModel, InferSelectModel, Table } from "drizzle-orm";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-orm/zod"
import { z } from "zod";

type ShapeFor<Row> = {
   [K in keyof Row]-?: undefined extends Row[K]
      ? z.ZodOptional<z.ZodType<Exclude<Row[K], undefined>>>
      : z.ZodType<Row[K]>;
};

export const selectSchemaFor = <T extends Table>(table: T) =>
   createSelectSchema(table) as unknown as z.ZodObject<ShapeFor<InferSelectModel<T>>>;

export const insertSchemaFor = <T extends Table>(table: T) =>
   createInsertSchema(table) as unknown as z.ZodObject<ShapeFor<InferInsertModel<T>>>;

export const updateSchemaFor = <T extends Table>(table: T) =>
   createUpdateSchema(table) as unknown as z.ZodObject<ShapeFor<Partial<InferInsertModel<T>>>>;