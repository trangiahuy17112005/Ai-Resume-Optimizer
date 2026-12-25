import mongoose from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ID");

export const interviewSessionTypeSchema = z.enum(["technical", "hr"]);

export const createInterviewSchema = z.object({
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
    .max(120, "Company name is too long")
    .optional(),
  jobDescription: z
    .string()
    .trim()
    .max(20000, "Job description must be 20,000 characters or less")
    .optional(),
  sessionType: interviewSessionTypeSchema,
});

export type CreateInterviewInput = z.infer<typeof createInterviewSchema>;

export const submitInterviewAnswersSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().trim().min(1, "Question id is required"),
        answer: z
          .string()
          .trim()
          .min(1, "Answer cannot be empty")
          .max(8000, "Answer must be 8,000 characters or less"),
      })
    )
    .min(1, "At least one answer is required")
    .max(30, "Too many answers"),
});

export type SubmitInterviewAnswersInput = z.infer<
  typeof submitInterviewAnswersSchema
>;

export const interviewQuestionsOutputSchema = z
  .object({
    questions: z
      .array(
        z.object({
          question: z.string().trim().min(1),
          category: z.string().trim().min(1),
          purpose: z.string().trim().min(1),
          answerOutline: z.string().trim().min(1),
        })
      )
      .min(1)
      .max(12),
  })
  .strict();

export type InterviewQuestionsOutput = z.infer<
  typeof interviewQuestionsOutputSchema
>;

export const interviewEvaluationOutputSchema = z
  .object({
    overallScore: z.number().int().min(0).max(100),
    answers: z
      .array(
        z.object({
          questionId: z.string().trim().min(1),
          feedback: z.string().trim().min(1),
          score: z.number().int().min(0).max(100),
        })
      )
      .min(1),
    strengths: z.array(z.string().trim().min(1)),
    weaknesses: z.array(z.string().trim().min(1)),
    generalTips: z.array(z.string().trim().min(1)),
  })
  .strict();

export type InterviewEvaluationOutput = z.infer<
  typeof interviewEvaluationOutputSchema
>;

export function isValidObjectId(value: string): boolean {
  return mongoose.isValidObjectId(value);
}
