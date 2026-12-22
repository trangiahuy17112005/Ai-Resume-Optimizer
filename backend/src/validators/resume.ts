import { z } from "zod";

export { analyzeResumeSchema } from "./analysis";
export { rewriteResumeSchema } from "./rewrite";

export const listResumesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(6),
  fileType: z.enum(["all", "pdf", "docx"]).default("all"),
  sortBy: z.enum(["newest", "oldest", "title"]).default("newest"),
  search: z.string().trim().max(120).default(""),
});

export type ListResumesQuery = z.infer<typeof listResumesQuerySchema>;

export const updateResumeSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title is too long"),
});

export type UpdateResumeInput = z.infer<typeof updateResumeSchema>;
