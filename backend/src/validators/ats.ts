import mongoose from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ID");

export const createJobMatchSchema = z.object({
  resumeId: objectIdSchema,
  versionId: objectIdSchema.optional(),
  jobTitle: z
    .string()
    .trim()
    .max(120, "Job title is too long")
    .optional(),
  companyName: z
    .string()
    .trim()
    .max(120, "Company name is too long")
    .optional(),
  jobDescription: z
    .string()
    .trim()
    .min(30, "Job description must be at least 30 characters")
    .max(20000, "Job description must be 20,000 characters or less"),
});

export type CreateJobMatchInput = z.infer<typeof createJobMatchSchema>;

export const listJobMatchesQuerySchema = z.object({
  resumeId: objectIdSchema.optional(),
});

export type ListJobMatchesQuery = z.infer<typeof listJobMatchesQuerySchema>;

export const jobMatchOutputSchema = z
  .object({
    matchScore: z.number().int().min(0).max(100),
    matchingKeywords: z.array(z.string().trim().min(1)),
    missingKeywords: z.array(z.string().trim().min(1)),
    suggestions: z.array(z.string().trim().min(1)),
  })
  .strict();

export type JobMatchOutput = z.infer<typeof jobMatchOutputSchema>;

export function isValidObjectId(value: string): boolean {
  return mongoose.isValidObjectId(value);
}
