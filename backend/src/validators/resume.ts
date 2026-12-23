import { z } from "zod";

export { analyzeResumeSchema } from "./analysis";

export const updateResumeSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title is too long"),
});

export type UpdateResumeInput = z.infer<typeof updateResumeSchema>;
