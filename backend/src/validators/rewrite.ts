import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ID");

export const rewriteResumeSchema = z.object({
  versionId: objectIdSchema.optional(),
  analysisId: objectIdSchema.optional(),
  rewriteIds: z.array(objectIdSchema.or(z.string().trim().min(1))).optional(),
});

export type RewriteResumeInput = z.infer<typeof rewriteResumeSchema>;
