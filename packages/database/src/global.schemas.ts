import z from "zod";

export const IdSchema = z.uuidv7();

export type PaginatedListType<Item> = {
   itemList: Item[];
   itemCount: number;
   firstItemIndex: number;
};