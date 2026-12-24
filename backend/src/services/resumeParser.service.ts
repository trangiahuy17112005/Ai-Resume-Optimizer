import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

import type { ResumeFileType } from "../models/Resume";
import { buildPrompt } from "../prompts/resumeParsing.prompt";
import ApiError from "../utils/ApiError";
import { generateJson } from "./ai.client";
import { parsedResumeSectionsSchema } from "../validators/resumeParsing";
import type { ParsedResumeSections } from "../validators/resumeParsing";

const DATE_RANGE_PATTERN =
  /\b(?:(?:\d{1,2}(?:ST|ND|RD|TH)?\s+)?(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|SEPT|OCT|NOV|DEC)[A-Z]*\.?\s+\d{2,4}|\d{1,2}\/\d{4})\s*(?:-|–|—|to)\s*(?:(?:\d{1,2}(?:ST|ND|RD|TH)?\s+)?(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|SEPT|OCT|NOV|DEC)[A-Z]*\.?\s+\d{2,4}|\d{1,2}\/\d{4})\b/gi;

function normalizePeriodKey(value: string): string {
  return value
    .toUpperCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeSearchText(value: string): string {
  return value.toUpperCase().replace(/\s+/g, " ").trim();
}

// Reassign detached project date ranges to projects in raw document order.
export function reconcileProjectPeriods(
  sections: ParsedResumeSections,
  rawText: string
): ParsedResumeSections {
  const projects = sections.projects;

  if (projects.length === 0) {
    return sections;
  }

  const periodKeys = projects.map((project) =>
    normalizePeriodKey(project.period)
  );
  if (periodKeys.some((period) => period.length === 0)) {
    return sections;
  }

  const periodKeySet = new Set(periodKeys);
  const rawMatches = Array.from(rawText.matchAll(DATE_RANGE_PATTERN))
    .map((match) => ({
      index: match.index != null ? match.index : 0,
      value: match[0].replace(/\s+/g, " ").trim(),
    }))
    .filter((match) => periodKeySet.has(normalizePeriodKey(match.value)));

  if (rawMatches.length !== projects.length) {
    return sections;
  }

  const searchableRaw = normalizeSearchText(rawText);
  const positionedProjects = projects.map((project, projectIndex) => {
    const nameKey = normalizeSearchText(project.name);
    return {
      project,
      projectIndex,
      position: nameKey.length > 0 ? searchableRaw.indexOf(nameKey) : -1,
    };
  });

  if (positionedProjects.some((entry) => entry.position < 0)) {
    return sections;
  }

  const uniquePositions = new Set(
    positionedProjects.map((entry) => entry.position)
  );
  if (uniquePositions.size !== positionedProjects.length) {
    return sections;
  }

  const orderedProjects = [...positionedProjects].sort(
    (left, right) => left.position - right.position
  );
  const orderedPeriods = [...rawMatches].sort(
    (left, right) => left.index - right.index
  );
  const reconciledProjects = [...projects];

  orderedProjects.forEach((entry, orderIndex) => {
    reconciledProjects[entry.projectIndex] = {
      ...entry.project,
      period: orderedPeriods[orderIndex].value,
    };
  });

  return { ...sections, projects: reconciledProjects };
}

// Apply project period reconciliation to a stored parsedSections object.
export function reconcileStoredSections(
  parsedSections: Record<string, unknown>,
  rawText: string
): Record<string, unknown> {
  const parsed = parsedResumeSectionsSchema.safeParse(parsedSections);

  if (!parsed.success) {
    return parsedSections;
  }

  return { ...reconcileProjectPeriods(parsed.data, rawText) };
}

function normalizeSpacedHeadings(text: string): string {
  return text.replace(
    /\b(?:[A-Z]\s+){2,}[A-Z]\b/g,
    (match) => match.replace(/\s+/g, "")
  );
}

function normalizeText(value: string): string {
  return normalizeSpacedHeadings(value)
    .replace(/--\s*\d+\s*of\s*\d+\s*--/gi, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function extractRawText(
  buffer: Buffer,
  fileType: ResumeFileType
): Promise<string> {
  if (fileType === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy().catch(() => undefined);
  }
}

// Extract readable text from a PDF or DOCX buffer.
export async function extractTextFromBuffer(
  buffer: Buffer,
  fileType: ResumeFileType
): Promise<string> {
  let extracted = "";

  try {
    extracted = await extractRawText(buffer, fileType);
  } catch {
    throw new ApiError(
      422,
      "Could not read this file. Please upload a valid, text-based PDF or DOCX."
    );
  }

  const clean = normalizeText(extracted);

  if (clean.length < 30) {
    throw new ApiError(
      422,
      "Could not extract enough text from this file. Please upload a text-based PDF or DOCX."
    );
  }

  return clean;
}

export async function parseResumeText(
  rawText: string
): Promise<Record<string, unknown>> {
  const response = await generateJson(buildPrompt(rawText));
  const parsed = parsedResumeSectionsSchema.safeParse(response);

  if (!parsed.success) {
    console.error(
      "[Resume parser] Gemini response failed schema validation",
      parsed.error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      }))
    );
    throw new ApiError(
      502,
      "The AI could not structure this resume. Please try uploading it again."
    );
  }

  return reconcileProjectPeriods(parsed.data, rawText);
}
