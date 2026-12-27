import { z } from "zod";

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
});

export const updateUserSchema = z
  .object({
    role: z.enum(["user", "admin"]).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => value.role !== undefined || value.isActive !== undefined, {
    message: "Provide role or isActive",
  });

export const activityTypeSchema = z.enum([
  "upload",
  "analyze",
  "rewrite",
  "export",
  "match",
  "cover_letter",
  "interview",
]);

export const listLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  userId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid user id")
    .optional(),
  type: activityTypeSchema.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListLogsQuery = z.infer<typeof listLogsQuerySchema>;
