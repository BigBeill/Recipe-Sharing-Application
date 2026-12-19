import z from "zod";

export const MongooseIdSchema = z.string().regex(/^[a-f\d]{24}$/i);