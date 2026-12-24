import { z } from "zod";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");

export const diffQuerySchema = z.object({
  from: objectIdSchema,
  to: objectIdSchema,
  mode: z.enum(["words", "lines"]).default("words"),
});

export type DiffQuery = z.infer<typeof diffQuerySchema>;
