import { z } from "zod";

export const exportQuerySchema = z.object({
  format: z.literal("docx"),
});

export type ExportQuery = z.infer<typeof exportQuerySchema>;

export const exportEventSchema = z.object({
  format: z.literal("pdf"),
});

export type ExportEventInput = z.infer<typeof exportEventSchema>;
