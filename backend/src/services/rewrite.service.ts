import mongoose from "mongoose";

import { Resume } from "../models/Resume";
import { ResumeAnalysis } from "../models/ResumeAnalysis";
import { ResumeVersion } from "../models/ResumeVersion";
import ApiError from "../utils/ApiError";
import { log } from "./activity.service";
import { isValidObjectId } from "../validators/analysis";
import type { RewriteResumeInput } from "../validators/rewrite";

interface RewriteRecord {
  id: string;
  original: string;
  rewritten: string;
}

function replaceOneNormalized(
  content: string,
  original: string,
  rewritten: string
): { content: string; replaced: boolean } {
  const exactIndex = content.indexOf(original);

  if (exactIndex >= 0) {
    return {
      content:
        content.slice(0, exactIndex) +
        rewritten +
        content.slice(exactIndex + original.length),
      replaced: true,
    };
  }

  const normalize = (value: string): string =>
    value.replace(/\s+/g, " ").trim();
  const normalizedOriginal = normalize(original);

  if (!normalizedOriginal) {
    return { content, replaced: false };
  }

  const whitespacePattern = normalizedOriginal
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/ /g, "\\s+");
  const match = new RegExp(whitespacePattern).exec(content);

  if (!match) {
    return { content, replaced: false };
  }

  return {
    content:
      content.slice(0, match.index) +
      rewritten +
      content.slice(match.index + match[0].length),
    replaced: true,
  };
}

function copyParsedSections(
  parsedSections: Record<string, unknown> | undefined,
  rewrites: RewriteRecord[]
): Record<string, unknown> | undefined {
  if (!parsedSections) {
    return undefined;
  }

  const copied = JSON.parse(JSON.stringify(parsedSections)) as Record<
    string,
    unknown
  >;
  const updateSectionBullets = (sectionKey: "experience" | "projects"): void => {
    const items = Array.isArray(copied[sectionKey]) ? copied[sectionKey] : [];

    for (const item of items) {
      if (!item || typeof item !== "object") {
        continue;
      }

      const sectionItem = item as { bullets?: unknown };
      if (!Array.isArray(sectionItem.bullets)) {
        continue;
      }

      sectionItem.bullets = sectionItem.bullets.map((bullet: unknown) => {
        if (typeof bullet !== "string") {
          return bullet;
        }

        const rewrite = rewrites.find(
          (itemRewrite) => bullet === itemRewrite.original
        );
        return rewrite ? rewrite.rewritten : bullet;
      });
    }
  };

  updateSectionBullets("experience");
  updateSectionBullets("projects");

  return copied;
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
}) {
  return {
    id: version._id.toString(),
    resumeId: version.resumeId.toString(),
    label: version.label,
    title: version.title,
    sourceType: version.sourceType,
    content: version.content,
    createdAt: version.createdAt,
    ...(version.parsedSections
      ? { parsedSections: version.parsedSections }
      : {}),
  };
}

export async function applyResumeRewrites(
  userId: string,
  resumeId: string,
  input: RewriteResumeInput
): Promise<{ appliedCount: number; version: ReturnType<typeof serializeVersion> }> {
  if (!isValidObjectId(resumeId)) {
    throw ApiError.notFound("Resume not found");
  }

  const resume = await Resume.findOne({ _id: resumeId, userId }).lean();
  if (!resume) {
    throw ApiError.notFound("Resume not found");
  }

  const versionId =
    input.versionId ||
    (resume.currentVersionId ? resume.currentVersionId.toString() : "");

  if (!versionId || !isValidObjectId(versionId)) {
    throw ApiError.notFound("Resume version not found");
  }

  const sourceVersion = await ResumeVersion.findOne({
    _id: versionId,
    resumeId: resume._id,
    userId,
  }).lean();

  if (!sourceVersion) {
    throw ApiError.notFound("Resume version not found");
  }

  let analysis;

  if (input.analysisId) {
    if (!isValidObjectId(input.analysisId)) {
      throw ApiError.notFound("Analysis not found");
    }

    analysis = await ResumeAnalysis.findOne({
      _id: input.analysisId,
      userId,
      resumeId: resume._id,
      versionId: sourceVersion._id,
    }).lean();
  } else {
    analysis = await ResumeAnalysis.findOne({
      userId,
      resumeId: resume._id,
      versionId: sourceVersion._id,
    })
      .sort({ createdAt: -1 })
      .lean();
  }

  if (!analysis) {
    throw ApiError.notFound("Analysis not found for this resume version");
  }

  const rewriteIds = input.rewriteIds?.filter((id) => id.trim().length > 0);
  const selectedRewrites: RewriteRecord[] =
    !rewriteIds || rewriteIds.length === 0
      ? analysis.bulletRewrites
      : analysis.bulletRewrites.filter((rewrite) =>
          rewriteIds.includes(rewrite.id)
        );

  if (selectedRewrites.length === 0) {
    throw ApiError.badRequest("No matching rewrites were found.");
  }

  let updatedContent = sourceVersion.content;
  let appliedCount = 0;
  const appliedRewrites: RewriteRecord[] = [];

  for (const rewrite of selectedRewrites) {
    const result = replaceOneNormalized(
      updatedContent,
      rewrite.original,
      rewrite.rewritten
    );

    if (result.replaced) {
      updatedContent = result.content;
      appliedCount += 1;
      appliedRewrites.push(rewrite);
    }
  }

  if (appliedCount === 0) {
    throw ApiError.badRequest(
      "No rewrite could be applied because the original bullet was not found."
    );
  }

  const versionCount = await ResumeVersion.countDocuments({
    resumeId: resume._id,
    userId,
  });
  const versionLabel = `V${versionCount + 1}`;

  const newVersion = await ResumeVersion.create({
    resumeId: resume._id,
    userId,
    label: versionLabel,
    title: "Rewrite pass",
    sourceType: "rewrite",
    content: updatedContent,
    parsedSections: copyParsedSections(
      sourceVersion.parsedSections,
      appliedRewrites
    ),
  });

  try {
    const updatedResume = await Resume.findOneAndUpdate(
      { _id: resume._id, userId },
      {
        $set: {
          currentVersionId: newVersion._id,
          content: updatedContent,
        },
      },
      { returnDocument: "after" }
    );

    if (!updatedResume) {
      await ResumeVersion.deleteOne({ _id: newVersion._id });
      throw ApiError.notFound("Resume not found");
    }
  } catch (error) {
    await ResumeVersion.deleteOne({ _id: newVersion._id });
    throw error;
  }

  await log(userId, {
    type: "rewrite",
    title: `${appliedCount} bullet${appliedCount === 1 ? "" : "s"} rewritten`,
    subtitle: `${resume.title} · ${sourceVersion.label} → ${newVersion.label}`,
    label: `${newVersion.label} created`,
    resumeId: resume._id.toString(),
    metadata: {
      appliedCount,
      sourceVersionId: sourceVersion._id.toString(),
      versionId: newVersion._id.toString(),
    },
  });

  return {
    appliedCount,
    version: serializeVersion(newVersion),
  };
}
