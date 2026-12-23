import { z } from "zod";

const linkSchema = z
  .object({
    label: z.string().default(""),
    url: z.string().default(""),
  })
  .strict();

const basicsSchema = z
  .object({
    name: z.string().default(""),
    title: z.string().default(""),
    location: z.string().default(""),
    email: z.string().default(""),
    phone: z.string().default(""),
    links: z.array(linkSchema).default([]),
  })
  .strict();

export const parsedResumeSectionsSchema = z
  .object({
    basics: basicsSchema.default({
      name: "",
      title: "",
      location: "",
      email: "",
      phone: "",
      links: [],
    }),
    summary: z.string().default(""),
    experience: z
      .array(
        z
          .object({
            company: z.string().default(""),
            role: z.string().default(""),
            period: z.string().default(""),
            location: z.string().default(""),
            bullets: z.array(z.string()).default([]),
          })
          .strict()
      )
      .default([]),
    education: z
      .array(
        z
          .object({
            degree: z.string().default(""),
            school: z.string().default(""),
            period: z.string().default(""),
            location: z.string().default(""),
            details: z.string().default(""),
          })
          .strict()
      )
      .default([]),
    skills: z.array(z.string()).default([]),
    projects: z
      .array(
        z
          .object({
            name: z.string().default(""),
            period: z.string().default(""),
            bullets: z.array(z.string()).default([]),
            description: z.string().default(""),
            tech: z.array(z.string()).default([]),
            links: z.array(linkSchema).default([]),
          })
          .strict()
      )
      .default([]),
    certifications: z
      .array(
        z
          .object({
            name: z.string().default(""),
            issuer: z.string().default(""),
            year: z.string().default(""),
          })
          .strict()
      )
      .default([]),
    languages: z.array(z.string()).default([]),
    interests: z.array(z.string()).default([]),
  })
  .strict();

export type ParsedResumeSections = z.infer<typeof parsedResumeSectionsSchema>;
