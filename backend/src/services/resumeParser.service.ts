import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

import type { ResumeFileType } from "../models/Resume";
import ApiError from "../utils/ApiError";

function normalizeText(value: string): string {
  return value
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
