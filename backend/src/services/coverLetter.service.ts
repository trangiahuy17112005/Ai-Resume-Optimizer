import { Document as DocxDocument, Packer, Paragraph, TextRun } from "docx";
import mongoose from "mongoose";

import { CoverLetter } from "../models/CoverLetter";
import { Resume } from "../models/Resume";
import { ResumeVersion } from "../models/ResumeVersion";
import {
  getCoverLetterPrompt,
  getImproveCoverLetterPrompt,
} from "../prompts/coverLetter.prompt";
import ApiError from "../utils/ApiError";
import { log } from "./activity.service";
import { generateJson } from "./ai.client";
import {
  coverLetterOutputSchema,
  isValidObjectId,
} from "../validators/coverLetter";
import type {
  CoverLetterOutput,
  CreateCoverLetterInput,
  ImproveCoverLetterInput,
  UpdateCoverLetterInput,
} from "../validators/coverLetter";
import type { CoverLetterTone } from "../models/CoverLetter";

export interface SerializedCoverLetter {
  id: string;
  resumeId: string;
  versionId: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  tone: CoverLetterTone;
  content: string;
  keyHighlights: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CoverLetterExport {
  buffer: Buffer;
  fileName: string;
}

interface CoverLetterSource {
  _id: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  versionId: mongoose.Types.ObjectId;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  tone: CoverLetterTone;
  content: string;
  keyHighlights: string[];
  createdAt: Date;
  updatedAt: Date;
}

function serializeCoverLetter(letter: CoverLetterSource): SerializedCoverLetter {
  return {
    id: letter._id.toString(),
    resumeId: letter.resumeId.toString(),
    versionId: letter.versionId.toString(),
    jobTitle: letter.jobTitle,
    companyName: letter.companyName,
    jobDescription: letter.jobDescription,
    tone: letter.tone,
    content: letter.content,
    keyHighlights: letter.keyHighlights,
    createdAt: letter.createdAt,
    updatedAt: letter.updatedAt,
  };
}

function dedupeStrings(values: string[], limit: number): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const trimmed = value.trim();
    const key = trimmed.toLowerCase();

    if (!trimmed || seen.has(key)) {
      continue;
    }

    seen.add(key);
    result.push(trimmed);

    if (result.length >= limit) {
      break;
    }
  }

  return result;
}

function parseAiOutput(response: unknown): CoverLetterOutput {
  const parsed = coverLetterOutputSchema.safeParse(response);

  if (!parsed.success) {
    console.error(
      "[CoverLetter] AI response failed schema validation",
      parsed.error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      }))
    );
    throw new ApiError(
      502,
      "The AI returned an invalid cover letter. Please try again."
    );
  }

  return {
    content: parsed.data.content.trim(),
    keyHighlights: dedupeStrings(parsed.data.keyHighlights, 5),
  };
}

async function findOwnedResume(userId: string, resumeId: string) {
  if (!isValidObjectId(resumeId)) {
    throw ApiError.notFound("Resume not found");
  }

  const resume = await Resume.findOne({ _id: resumeId, userId }).lean();

  if (!resume) {
    throw ApiError.notFound("Resume not found");
  }

  return resume;
}

async function findOwnedVersion(
  userId: string,
  resumeId: mongoose.Types.ObjectId,
  versionId: string
) {
  if (!isValidObjectId(versionId)) {
    throw ApiError.notFound("Resume version not found");
  }

  const version = await ResumeVersion.findOne({
    _id: versionId,
    resumeId,
    userId,
  }).lean();

  if (!version) {
    throw ApiError.notFound("Resume version not found");
  }

  return version;
}

async function resolveResumeVersion(
  userId: string,
  resumeId: string,
  versionId?: string
) {
  const resume = await findOwnedResume(userId, resumeId);
  const resolvedVersionId =
    versionId || (resume.currentVersionId ? resume.currentVersionId.toString() : "");

  if (!resolvedVersionId) {
    throw ApiError.badRequest("This resume does not have a version to use.");
  }

  const version = await findOwnedVersion(userId, resume._id, resolvedVersionId);
  const resumeText = version.content.trim();

  if (resumeText.length < 30) {
    throw ApiError.badRequest(
      "This resume has no readable text. Please upload a text-based PDF or DOCX."
    );
  }

  return { resume, version, resumeText };
}

async function findOwnedCoverLetter(userId: string, coverLetterId: string) {
  if (!isValidObjectId(coverLetterId)) {
    throw ApiError.notFound("Cover letter not found");
  }

  const letter = await CoverLetter.findOne({ _id: coverLetterId, userId });

  if (!letter) {
    throw ApiError.notFound("Cover letter not found");
  }

  return letter;
}

// Generate and save a tailored cover letter from an owned resume version and job info.
export async function createCoverLetter(
  userId: string,
  input: CreateCoverLetterInput
): Promise<SerializedCoverLetter> {
  const { resume, version, resumeText } = await resolveResumeVersion(
    userId,
    input.resumeId,
    input.versionId
  );
  const tone: CoverLetterTone = input.tone ? input.tone : "professional";
  const jobTitle = input.jobTitle.trim();
  const companyName = input.companyName.trim();
  const jobDescription = input.jobDescription ? input.jobDescription.trim() : "";
  const response = await generateJson(
    getCoverLetterPrompt({
      resumeText,
      jobTitle,
      companyName,
      jobDescription,
      tone,
    })
  );
  const output = parseAiOutput(response);
  const letter = await CoverLetter.create({
    userId,
    resumeId: resume._id,
    versionId: version._id,
    jobTitle,
    companyName,
    jobDescription,
    tone,
    content: output.content,
    keyHighlights: output.keyHighlights,
  });

  await log(userId, {
    type: "cover_letter",
    title: "Cover letter generated",
    subtitle: `${jobTitle} · ${companyName} · ${tone} tone`,
    label: "Cover Letter",
    resumeId: resume._id.toString(),
    metadata: {
      coverLetterId: letter._id.toString(),
      versionId: version._id.toString(),
      tone,
    },
  });

  return serializeCoverLetter(letter);
}

// List the current user's saved cover letters, newest first.
export async function listCoverLetters(
  userId: string
): Promise<SerializedCoverLetter[]> {
  const letters = await CoverLetter.find({ userId })
    .sort({ createdAt: -1 })
    .lean();

  return letters.map(serializeCoverLetter);
}

// Load one owned cover letter.
export async function getCoverLetter(
  userId: string,
  coverLetterId: string
): Promise<SerializedCoverLetter> {
  const letter = await findOwnedCoverLetter(userId, coverLetterId);
  return serializeCoverLetter(letter);
}

// Update editable fields of one owned cover letter.
export async function updateCoverLetter(
  userId: string,
  coverLetterId: string,
  input: UpdateCoverLetterInput
): Promise<SerializedCoverLetter> {
  const letter = await findOwnedCoverLetter(userId, coverLetterId);

  if (input.content !== undefined) {
    letter.content = input.content.trim();
  }

  if (input.jobTitle !== undefined) {
    letter.jobTitle = input.jobTitle.trim();
  }

  if (input.companyName !== undefined) {
    letter.companyName = input.companyName.trim();
  }

  if (input.tone !== undefined) {
    letter.tone = input.tone;
  }

  await letter.save();
  return serializeCoverLetter(letter);
}

// Rewrite an owned cover letter with AI guidance and save the improved version.
export async function improveCoverLetter(
  userId: string,
  coverLetterId: string,
  input: ImproveCoverLetterInput
): Promise<SerializedCoverLetter> {
  const letter = await findOwnedCoverLetter(userId, coverLetterId);
  const instruction = input.instruction ? input.instruction.trim() : "";
  const response = await generateJson(
    getImproveCoverLetterPrompt({
      content: letter.content,
      jobTitle: letter.jobTitle,
      companyName: letter.companyName,
      jobDescription: letter.jobDescription,
      tone: letter.tone,
      instruction,
    })
  );
  const output = parseAiOutput(response);
  letter.content = output.content;
  letter.keyHighlights = output.keyHighlights;
  await letter.save();

  return serializeCoverLetter(letter);
}

// Delete one owned cover letter.
export async function deleteCoverLetter(
  userId: string,
  coverLetterId: string
): Promise<void> {
  if (!isValidObjectId(coverLetterId)) {
    throw ApiError.notFound("Cover letter not found");
  }

  const deleted = await CoverLetter.findOneAndDelete({
    _id: coverLetterId,
    userId,
  }).lean();

  if (!deleted) {
    throw ApiError.notFound("Cover letter not found");
  }
}

function sanitizeFileNamePart(value: string, fallback: string): string {
  const sanitized = value
    .replace(/[^a-z0-9\-_ ]/gi, "")
    .trim()
    .replace(/\s+/g, "_");

  return sanitized.length > 0 ? sanitized : fallback;
}

function buildCoverLetterFileName(companyName: string, jobTitle: string): string {
  const company = sanitizeFileNamePart(companyName, "Company");
  const role = sanitizeFileNamePart(jobTitle, "Role");

  return `${company}_${role}_Cover_Letter.docx`;
}

async function buildCoverLetterDocx(content: string): Promise<Buffer> {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const children = lines.map(
    (line) =>
      new Paragraph({
        spacing: { after: 160, line: 320 },
        children: [
          new TextRun({ text: line, size: 22, font: "Calibri", color: "111418" }),
        ],
      })
  );

  if (children.length === 0) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: "No content available.", size: 22 })],
      })
    );
  }

  const doc = new DocxDocument({
    styles: {
      default: {
        document: {
          run: { font: "Calibri", size: 22, color: "111418" },
          paragraph: { spacing: { after: 120 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1100, right: 1100, bottom: 1100, left: 1100 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}

// Generate a DOCX export for one owned cover letter and record the activity.
export async function generateCoverLetterDocx(
  userId: string,
  coverLetterId: string
): Promise<CoverLetterExport> {
  const letter = await findOwnedCoverLetter(userId, coverLetterId);
  const buffer = await buildCoverLetterDocx(letter.content);
  const fileName = buildCoverLetterFileName(letter.companyName, letter.jobTitle);

  await log(userId, {
    type: "export",
    title: "Exported cover letter as DOCX",
    subtitle: `${letter.jobTitle} · ${letter.companyName}`,
    label: "Cover Letter",
    resumeId: letter.resumeId.toString(),
    metadata: {
      format: "docx",
      coverLetterId: letter._id.toString(),
    },
  });

  return { buffer, fileName };
}
