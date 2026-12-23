import mongoose from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ID");

export const analyzeResumeSchema = z.object({
  versionId: objectIdSchema.optional(),
  targetRole: z.string().trim().max(120, "Target role is too long").optional(),
});

export type AnalyzeResumeInput = z.infer<typeof analyzeResumeSchema>;

const scoreBreakdownSchema = z
  .object({
    keywords: z.number().int().min(0).max(25),
    formatting: z.number().int().min(0).max(25),
    impact: z.number().int().min(0).max(25),
    clarity: z.number().int().min(0).max(25),
  })
  .strict();

export const resumeAnalysisOutputSchema = z
  .object({
    atsScore: z.number().int().min(0).max(100),
    summary: z.string().trim().min(1),
    scoreBreakdown: scoreBreakdownSchema,
    issues: z.array(
      z
        .object({
          title: z.string().trim().min(1),
          severity: z.enum(["low", "medium", "high"]),
          explanation: z.string().trim().min(1),
          fix: z.string().trim().min(1),
        })
        .strict()
    ),
    strengths: z.array(z.string().trim().min(1)),
    keywordsPresent: z.array(z.string().trim().min(1)),
    keywordsMissing: z.array(z.string().trim().min(1)),
    bulletRewrites: z.array(
      z
        .object({
          id: z.string().trim().min(1),
          section: z.string().trim().min(1),
          original: z.string().trim().min(1),
          rewritten: z.string().trim().min(1),
          rationale: z.string().trim().min(1),
        })
        .strict()
    ),
  })
  .strict()
  .superRefine((analysis, context) => {
    const breakdownTotal = Object.values(analysis.scoreBreakdown).reduce(
      (total, score) => total + score,
      0
    );

    if (analysis.atsScore !== breakdownTotal) {
      context.addIssue({
        code: "custom",
        message: "ATS score must equal the score breakdown total",
        path: ["atsScore"],
      });
    }
  });

export type ResumeAnalysisOutput = z.infer<typeof resumeAnalysisOutputSchema>;

export function isValidObjectId(value: string): boolean {
  return mongoose.isValidObjectId(value);
}
