import mongoose from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ID");

export const coverLetterToneSchema = z.enum([
  "professional",
  "formal",
  "creative",
]);

export const createCoverLetterSchema = z.object({
  resumeId: objectIdSchema,
  versionId: objectIdSchema.optional(),
  jobTitle: z
    .string()
    .trim()
    .min(1, "Job title is required")
    .max(120, "Job title is too long"),
  companyName: z
    .string()
    .trim()
    .min(1, "Company name is required")
    .max(120, "Company name is too long"),
  jobDescription: z
    .string()
    .trim()
    .max(20000, "Job description must be 20,000 characters or less")
    .optional(),
  tone: coverLetterToneSchema.optional(),
});

export type CreateCoverLetterInput = z.infer<typeof createCoverLetterSchema>;

export const updateCoverLetterSchema = z
  .object({
    content: z
      .string()
      .trim()
      .min(1, "Cover letter content is required")
      .max(30000, "Cover letter content must be 30,000 characters or less")
      .optional(),
    jobTitle: z
      .string()
      .trim()
      .min(1, "Job title is required")
      .max(120, "Job title is too long")
      .optional(),
    companyName: z
      .string()
      .trim()
      .min(1, "Company name is required")
      .max(120, "Company name is too long")
      .optional(),
    tone: coverLetterToneSchema.optional(),
  })
  .refine(
    (value) =>
      value.content !== undefined ||
      value.jobTitle !== undefined ||
      value.companyName !== undefined ||
      value.tone !== undefined,
    { message: "At least one field is required" }
  );

export type UpdateCoverLetterInput = z.infer<typeof updateCoverLetterSchema>;

export const improveCoverLetterSchema = z.object({
  instruction: z
    .string()
    .trim()
    .max(1000, "Instruction must be 1,000 characters or less")
    .optional(),
});

export type ImproveCoverLetterInput = z.infer<typeof improveCoverLetterSchema>;

export const coverLetterExportQuerySchema = z.object({
  format: z.enum(["pdf", "docx"]).optional(),
});

export const coverLetterOutputSchema = z
  .object({
    content: z.string().trim().min(1),
    keyHighlights: z.array(z.string().trim().min(1)),
  })
  .strict();

export type CoverLetterOutput = z.infer<typeof coverLetterOutputSchema>;

export function isValidObjectId(value: string): boolean {
  return mongoose.isValidObjectId(value);
}
