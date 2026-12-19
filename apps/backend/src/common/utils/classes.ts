import { Types } from "mongoose";

type AnyFn = (...args: any[]) => any;

type Leaf = string | number | boolean | bigint | symbol | null | undefined | Date | Types.ObjectId;

type FieldOf<T> =
  T extends Leaf ? T :
  T extends readonly (infer U)[] ? FieldOf<U>[] :
  T extends object ? ClassFields<T> :
  T;

export type ClassFields<T> = {
  [K in keyof T as T[K] extends AnyFn ? never : K]: FieldOf<T[K]>;
};