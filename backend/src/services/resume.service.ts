import crypto from "node:crypto";
import fs from "node:fs/promises";
import mongoose from "mongoose";
import path from "node:path";

import env from "../config/env";
import { Resume, type ResumeFileType } from "../models/Resume";
import { ResumeAnalysis } from "../models/ResumeAnalysis";
import { ResumeVersion } from "../models/ResumeVersion";
import ApiError from "../utils/ApiError";
import { log } from "./activity.service";
import {
  extractTextFromBuffer,
  parseResumeText,
  reconcileStoredSections,
} from "./resumeParser.service";

export interface UploadedResumeFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

export interface SerializedLatestAnalysis {
  id: string;
  atsScore: number;
  createdAt: Date;
}

export interface SerializedResume {
  id: string;
  title: string;
  fileName: string;
  fileType: ResumeFileType;
  content: string;
  skills: string[];
  score: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  latestVersionNumber: number;
  latestAnalysis: SerializedLatestAnalysis | null;
}

export interface SerializedVersion {
  id: string;
  resumeId: string;
  label: string;
  title: string;
  sourceType: string;
  content: string;
  createdAt: Date;
  parsedSections?: Record<string, unknown>;
}

export interface ResumeDetail extends SerializedResume {
  versions: SerializedVersion[];
  currentVersionId?: string;
}

function detectFileType(file: UploadedResumeFile): ResumeFileType {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype.toLowerCase();

  if (
    ext === ".pdf" &&
    (mime === "application/pdf" || mime === "application/octet-stream")
  ) {
    return "pdf";
  }

  if (
    ext === ".docx" &&
    (mime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mime === "application/octet-stream")
  ) {
    return "docx";
  }

  throw ApiError.badRequest("Only PDF and DOCX files are supported");
}

function validId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

function storedFilePath(filePath: string): string {
  return path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);
}

function serializeResume(
  resume: {
    _id: mongoose.Types.ObjectId;
    title: string;
    fileName: string;
    fileType: ResumeFileType;
    content: string;
    skills: string[];
    score: number;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  },
  versionCount: number,
  latestAnalysis: SerializedLatestAnalysis | null = null
): SerializedResume {
  return {
    id: resume._id.toString(),
    title: resume.title,
    fileName: resume.fileName,
    fileType: resume.fileType,
    content: resume.content,
    skills: resume.skills,
    score: resume.score,
    status: resume.status,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
    latestVersionNumber: versionCount,
    latestAnalysis,
  };
}

function serializeVersion(version: {
  _id: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  label: string;
  title: string;
  sourceType: string;
  content: string;
  createdAt: Date;
  parsedSections?: Record<string, unknown>;
}): SerializedVersion {
  const result: SerializedVersion = {
    id: version._id.toString(),
    resumeId: version.resumeId.toString(),
    label: version.label,
    title: version.title,
    sourceType: version.sourceType,
    content: version.content,
    createdAt: version.createdAt,
  };

  if (version.parsedSections) {
    result.parsedSections = reconcileStoredSections(
      version.parsedSections,
      version.content
    );
  }

  return result;
}

// Verify ownership first, then return the resume with its versions.
async function loadResumeDetail(
  userId: string,
  resumeId: string
): Promise<ResumeDetail> {
  const resume = await Resume.findOne({ _id: resumeId, userId }).lean();

  if (!resume) {
    throw ApiError.notFound("Resume not found");
  }

  const versions = await ResumeVersion.find({ resumeId: resume._id, userId })
    .sort({ createdAt: 1 })
    .lean();

  const serializedVersions = versions.map((version) => serializeVersion(version));
  const currentVersionId = resume.currentVersionId
    ? resume.currentVersionId.toString()
    : serializedVersions.length > 0
      ? serializedVersions[serializedVersions.length - 1].id
      : undefined;

  const detail: ResumeDetail = {
    ...serializeResume(resume, serializedVersions.length),
    versions: serializedVersions,
  };

  if (currentVersionId) {
    detail.currentVersionId = currentVersionId;
  }

  return detail;
}

// Upload, extract text, and create a resume with a first version.
export async function uploadResume(
  userId: string,
  file: UploadedResumeFile | undefined,
  rawTitle: unknown
): Promise<SerializedResume> {
  if (!file) {
    throw ApiError.badRequest("Resume file is required");
  }

  if (!file.buffer || file.buffer.length === 0) {
    throw ApiError.badRequest("Uploaded file is empty");
  }

  const fileType = detectFileType(file);
  const content = await extractTextFromBuffer(file.buffer, fileType);
  const parsedSections = await parseResumeText(content);
  const originalBase = path.basename(file.originalname, path.extname(file.originalname));
  const title =
    typeof rawTitle === "string" && rawTitle.trim().length > 0
      ? rawTitle.trim().slice(0, 120)
      : (originalBase || "Resume").slice(0, 120);
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${fileType}`;
  const relativePath = path
    .join(env.uploadDir, safeName)
    .replace(/\\/g, "/");
  const absolutePath = storedFilePath(relativePath);

  await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  await fs.writeFile(absolutePath, file.buffer);

  let resumeId: mongoose.Types.ObjectId | null = null;
  let versionId: mongoose.Types.ObjectId | null = null;

  try {
    const resume = await Resume.create({
      userId,
      title,
      fileName: path.basename(file.originalname).slice(0, 255),
      fileType,
      filePath: relativePath,
      content,
      skills: Array.isArray(parsedSections.skills)
        ? parsedSections.skills.filter(
            (skill): skill is string => typeof skill === "string"
          )
        : [],
      status: "draft",
    });
    resumeId = resume._id;

    const version = await ResumeVersion.create({
      resumeId: resume._id,
      userId,
      label: "V1",
      title: "Upload",
      sourceType: "upload",
      content,
      parsedSections,
    });
    versionId = version._id;

    resume.currentVersionId = version._id;
    await resume.save();

    await log(userId, {
      type: "upload",
      title: `${resume.fileName} uploaded`,
      subtitle: `${resume.title} · parsed and ready`,
      label: "V1",
      resumeId: resume._id.toString(),
      metadata: {
        fileName: resume.fileName,
        versionId: version._id.toString(),
      },
    });

    return serializeResume(resume, 1);
  } catch (error) {
    await fs.unlink(absolutePath).catch(() => undefined);

    if (versionId) {
      await ResumeVersion.deleteOne({ _id: versionId }).catch(() => undefined);
    }

    if (resumeId) {
      await Resume.deleteOne({ _id: resumeId }).catch(() => undefined);
    }

    throw error;
  }
}

// List one page of the current user's resumes, ordered by most recently updated.
export async function listResumes(
  userId: string,
  page = 1,
  limit = 6,
  fileType: "all" | ResumeFileType = "all",
  sortBy: "newest" | "oldest" | "title" = "newest",
  search = ""
): Promise<{
  resumes: SerializedResume[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter = {
    userId,
    ...(fileType !== "all" ? { fileType } : {}),
    ...(escapedSearch
      ? {
          title: { $regex: escapedSearch, $options: "i" },
        }
      : {}),
  };
  const sort: Record<string, 1 | -1> =
    sortBy === "title"
      ? { title: 1 }
      : sortBy === "oldest"
        ? { updatedAt: 1 }
        : { updatedAt: -1 };
  const skip = (page - 1) * limit;
  const [documents, total] = await Promise.all([
    Resume.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Resume.countDocuments(filter),
  ]);
  const pageResumeIds = documents.map((resume) => resume._id);
  const counts =
    pageResumeIds.length > 0
      ? await ResumeVersion.aggregate<{
          _id: mongoose.Types.ObjectId;
          count: number;
        }>([
          {
            $match: {
              userId: new mongoose.Types.ObjectId(userId),
              resumeId: { $in: pageResumeIds },
            },
          },
          { $group: { _id: "$resumeId", count: { $sum: 1 } } },
        ])
      : [];
  const countMap: { [key: string]: number } = {};

  for (const item of counts) {
    countMap[item._id.toString()] = item.count;
  }

  const pageAnalyses =
    pageResumeIds.length > 0
      ? await ResumeAnalysis.find({
          userId: new mongoose.Types.ObjectId(userId),
          resumeId: { $in: pageResumeIds },
        })
          .sort({ createdAt: -1, _id: -1 })
          .select("resumeId atsScore createdAt")
          .lean()
      : [];
  const latestAnalysisMap: {
    [key: string]: SerializedLatestAnalysis;
  } = {};

  for (const analysis of pageAnalyses) {
    const resumeId = analysis.resumeId.toString();
    if (!latestAnalysisMap[resumeId]) {
      latestAnalysisMap[resumeId] = {
        id: analysis._id.toString(),
        atsScore: analysis.atsScore,
        createdAt: analysis.createdAt,
      };
    }
  }

  return {
    resumes: documents.map((resume) =>
      serializeResume(
        resume,
        countMap[resume._id.toString()] || 0,
        latestAnalysisMap[resume._id.toString()] || null
      )
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Return one owned resume with its versions.
export async function getResume(
  userId: string,
  resumeId: string
): Promise<ResumeDetail> {
  if (!validId(resumeId)) {
    throw ApiError.notFound("Resume not found");
  }

  return loadResumeDetail(userId, resumeId);
}

// Return one owned version of a resume.
export async function getResumeVersion(
  userId: string,
  resumeId: string,
  versionId: string
): Promise<SerializedVersion> {
  if (!validId(resumeId) || !validId(versionId)) {
    throw ApiError.notFound("Resume version not found");
  }

  const resume = await Resume.findOne({ _id: resumeId, userId }).select("_id").lean();

  if (!resume) {
    throw ApiError.notFound("Resume not found");
  }

  const version = await ResumeVersion.findOne({
    _id: versionId,
    resumeId: resume._id,
    userId,
  }).lean();

  if (!version) {
    throw ApiError.notFound("Resume version not found");
  }

  return serializeVersion(version);
}

// Rename an owned resume.
export async function updateResume(
  userId: string,
  resumeId: string,
  title: string
): Promise<ResumeDetail> {
  if (!validId(resumeId)) {
    throw ApiError.notFound("Resume not found");
  }

  const updated = await Resume.findOneAndUpdate(
    { _id: resumeId, userId },
    { $set: { title: title.trim() } },
    { returnDocument: "after", runValidators: true }
  ).select("_id").lean();

  if (!updated) {
    throw ApiError.notFound("Resume not found");
  }

  return loadResumeDetail(userId, resumeId);
}

// Delete an owned resume, all versions, and the stored file.
export async function deleteResume(
  userId: string,
  resumeId: string
): Promise<void> {
  if (!validId(resumeId)) {
    throw ApiError.notFound("Resume not found");
  }

  const resume = await Resume.findOneAndDelete({ _id: resumeId, userId }).lean();

  if (!resume) {
    throw ApiError.notFound("Resume not found");
  }

  await ResumeVersion.deleteMany({ resumeId: resume._id, userId });

  if (resume.filePath) {
    await fs.unlink(storedFilePath(resume.filePath)).catch(() => undefined);
  }
}
