import {
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Tab,
  TabStopType,
  TextRun,
} from "docx";
import mongoose from "mongoose";

import { Resume } from "../models/Resume";
import { ResumeVersion } from "../models/ResumeVersion";
import ApiError from "../utils/ApiError";
import { parsedResumeSectionsSchema } from "../validators/resumeParsing";
import type { ParsedResumeSections } from "../validators/resumeParsing";
import { log } from "./activity.service";
import { reconcileProjectPeriods } from "./resumeParser.service";

const COLORS = {
  ink: "111418",
  inkMuted: "5C6470",
  accent: "2F4A3A",
  hairline: "E5E5DF",
};

const PAGE_WIDTH_TWIPS = 11906;
const PAGE_MARGIN_TWIPS = 1000;
const CONTENT_WIDTH_TWIPS = PAGE_WIDTH_TWIPS - PAGE_MARGIN_TWIPS * 2;

interface ExportTarget {
  resumeId: mongoose.Types.ObjectId;
  resumeTitle: string;
  version: {
    _id: mongoose.Types.ObjectId;
    label: string;
    title: string;
    content: string;
    parsedSections?: Record<string, unknown>;
  };
}

export interface ExportedDocument {
  buffer: Buffer;
  fileName: string;
}

function isValidObjectId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

function clean(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function sanitizeFileNamePart(value: string, fallback: string): string {
  const sanitized = value
    .replace(/[^a-z0-9\-_ ]/gi, "")
    .trim()
    .replace(/\s+/g, "_");

  return sanitized.length > 0 ? sanitized : fallback;
}

// Build an ASCII-safe filename such as TenCV_V1.docx.
function buildExportFileName(resumeTitle: string, versionLabel: string): string {
  const base = sanitizeFileNamePart(resumeTitle, "resume");
  const label = sanitizeFileNamePart(versionLabel, "V1");

  return `${base}_${label}.docx`;
}

// Verify ownership and load the resume/version pair needed for export.
async function loadExportTarget(
  userId: string,
  resumeId: string,
  versionId: string
): Promise<ExportTarget> {
  if (!isValidObjectId(resumeId) || !isValidObjectId(versionId)) {
    throw ApiError.notFound("Resume version not found");
  }

  const resume = await Resume.findOne({ _id: resumeId, userId })
    .select("title")
    .lean();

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

  return {
    resumeId: resume._id,
    resumeTitle: resume.title,
    version,
  };
}

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    keepNext: true,
    spacing: { before: 260, after: 110 },
    border: {
      bottom: {
        style: BorderStyle.SINGLE,
        size: 6,
        color: COLORS.hairline,
        space: 4,
      },
    },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        size: 18,
        color: COLORS.accent,
        characterSpacing: 28,
      }),
    ],
  });
}

function bodyParagraph(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 80, line: 300 },
    children: [new TextRun({ text, size: 21, color: COLORS.ink })],
  });
}

function bulletParagraph(text: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 50, line: 290 },
    children: [new TextRun({ text, size: 21, color: COLORS.ink })],
  });
}

function metaParagraph(text: string, bold = false, color = COLORS.inkMuted): Paragraph {
  return new Paragraph({
    spacing: { after: 70 },
    children: [
      new TextRun({
        text,
        bold,
        size: 20,
        color,
      }),
    ],
  });
}

function buildStructuredChildren(sections: ParsedResumeSections): Paragraph[] {
  const children: Paragraph[] = [];
  const { basics } = sections;

  const name = clean(basics.name);
  if (name) {
    children.push(
      new Paragraph({
        spacing: { after: 50 },
        children: [
          new TextRun({
            text: name,
            bold: true,
            size: 46,
            color: COLORS.ink,
          }),
        ],
      })
    );
  }

  const headline = clean(basics.title);
  if (headline) {
    children.push(
      new Paragraph({
        spacing: { after: 70 },
        children: [
          new TextRun({
            text: headline,
            size: 22,
            color: COLORS.accent,
          }),
        ],
      })
    );
  }

  const contactParts = [basics.location, basics.email, basics.phone]
    .map((part) => clean(part))
    .filter((part) => part.length > 0);

  for (const link of basics.links) {
    const label = clean(link.label) || clean(link.url);
    if (label) {
      contactParts.push(label);
    }
  }

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        border: {
          bottom: {
            style: BorderStyle.SINGLE,
            size: 6,
            color: COLORS.hairline,
            space: 8,
          },
        },
        children: [
          new TextRun({
            text: contactParts.join("  |  "),
            size: 19,
            color: COLORS.inkMuted,
          }),
        ],
      })
    );
  }

  const summary = sections.summary.trim();
  if (summary) {
    children.push(sectionHeading("Summary"));
    for (const line of summary.split(/\r?\n+/)) {
      const text = clean(line);
      if (text) {
        children.push(bodyParagraph(text));
      }
    }
  }

  if (sections.experience.length > 0) {
    children.push(sectionHeading("Experience"));
    for (const item of sections.experience) {
      const role = clean(item.role);
      const period = clean(item.period);
      const headerParts: TextRun[] = [];

      if (role) {
        headerParts.push(
          new TextRun({ text: role, bold: true, size: 22, color: COLORS.ink })
        );
      }
      if (period) {
        headerParts.push(
          new TextRun({
            text: `${headerParts.length > 0 ? "   " : ""}${period}`,
            size: 19,
            color: COLORS.inkMuted,
          })
        );
      }
      if (headerParts.length > 0) {
        children.push(
          new Paragraph({
            keepNext: true,
            spacing: { before: 100, after: 20 },
            children: headerParts,
          })
        );
      }

      const company = [clean(item.company), clean(item.location)]
        .filter((part) => part.length > 0)
        .join("  ·  ");
      if (company) {
        children.push(
          new Paragraph({
            keepNext: item.bullets.length > 0,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: company,
                bold: true,
                size: 20,
                color: COLORS.accent,
              }),
            ],
          })
        );
      }

      for (const bullet of item.bullets) {
        const text = clean(bullet);
        if (text) {
          children.push(bulletParagraph(text));
        }
      }
    }
  }

  if (sections.projects.length > 0) {
    children.push(sectionHeading("Projects"));
    for (const project of sections.projects) {
      const name = clean(project.name);
      const period = clean(project.period);
      const tech = project.tech
        .map((item) => clean(item))
        .filter((item) => item.length > 0);
      const headerParts: TextRun[] = [];

      if (name) {
        headerParts.push(
          new TextRun({ text: name, bold: true, size: 21, color: COLORS.ink })
        );
      }
      if (period) {
        if (headerParts.length > 0) {
          headerParts.push(new TextRun({ children: [new Tab()] }));
        }
        headerParts.push(
          new TextRun({ text: period, size: 19, color: COLORS.inkMuted })
        );
      }
      if (headerParts.length > 0) {
        children.push(
          new Paragraph({
            keepNext: true,
            spacing: { before: 90, after: 20 },
            tabStops: [
              { type: TabStopType.RIGHT, position: CONTENT_WIDTH_TWIPS },
            ],
            children: headerParts,
          })
        );
      }
      if (tech.length > 0) {
        children.push(
          new Paragraph({
            keepNext: project.bullets.length > 0,
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: tech.join(" · "),
                size: 19,
                color: COLORS.accent,
              }),
            ],
          })
        );
      }

      if (project.bullets.length > 0) {
        for (const bullet of project.bullets) {
          const text = clean(bullet);
          if (text) {
            children.push(bulletParagraph(text));
          }
        }
      } else {
        const description = project.description.trim();
        for (const line of description.split(/\r?\n+/)) {
          const text = clean(line);
          if (text) {
            children.push(bodyParagraph(text));
          }
        }
      }

      const links = project.links
        .map((link) => clean(link.label) || clean(link.url))
        .filter((item) => item.length > 0);
      if (links.length > 0) {
        children.push(metaParagraph(links.join("  |  "), false, COLORS.accent));
      }
    }
  }

  if (sections.education.length > 0) {
    children.push(sectionHeading("Education"));
    for (const item of sections.education) {
      const degree = clean(item.degree);
      const period = clean(item.period);
      const headerParts: TextRun[] = [];

      if (degree) {
        headerParts.push(
          new TextRun({
            text: degree,
            bold: true,
            size: 21,
            color: COLORS.ink,
          })
        );
      }
      if (period) {
        headerParts.push(
          new TextRun({
            text: `${headerParts.length > 0 ? "   " : ""}${period}`,
            size: 19,
            color: COLORS.inkMuted,
          })
        );
      }
      if (headerParts.length > 0) {
        children.push(
          new Paragraph({
            keepNext: true,
            spacing: { before: 80, after: 20 },
            children: headerParts,
          })
        );
      }

      const school = [clean(item.school), clean(item.location)]
        .filter((part) => part.length > 0)
        .join("  ·  ");
      if (school) {
        children.push(
          new Paragraph({
            keepNext: item.details.trim().length > 0,
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: school,
                size: 20,
                color: COLORS.accent,
              }),
            ],
          })
        );
      }

      const details = clean(item.details);
      if (details) {
        children.push(metaParagraph(details));
      }
    }
  }

  const skills = sections.skills
    .map((skill) => clean(skill))
    .filter((skill) => skill.length > 0);
  if (skills.length > 0) {
    children.push(sectionHeading("Skills"));
    children.push(bodyParagraph(skills.join(", ")));
  }

  if (sections.certifications.length > 0) {
    children.push(sectionHeading("Certifications"));
    for (const item of sections.certifications) {
      const name = clean(item.name);
      const meta = [clean(item.issuer), clean(item.year)]
        .filter((part) => part.length > 0)
        .join(" · ");
      if (!name && !meta) {
        continue;
      }

      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: name || meta,
              bold: true,
              size: 21,
              color: COLORS.ink,
            }),
            ...(name && meta
              ? [
                  new TextRun({
                    text: `  ·  ${meta}`,
                    size: 19,
                    color: COLORS.inkMuted,
                  }),
                ]
              : []),
          ],
        })
      );
    }
  }

  const languages = sections.languages
    .map((item) => clean(item))
    .filter((item) => item.length > 0);
  if (languages.length > 0) {
    children.push(sectionHeading("Languages"));
    children.push(bodyParagraph(languages.join(", ")));
  }

  const interests = sections.interests
    .map((item) => clean(item))
    .filter((item) => item.length > 0);
  if (interests.length > 0) {
    children.push(sectionHeading("Interests"));
    children.push(bodyParagraph(interests.join(", ")));
  }

  return children;
}

function buildRawChildren(content: string): Paragraph[] {
  const children: Paragraph[] = [];

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      children.push(bulletParagraph(bulletMatch[1].trim()));
    } else {
      children.push(bodyParagraph(line));
    }
  }

  return children;
}

function hasStructuredSections(sections: ParsedResumeSections): boolean {
  return (
    sections.summary.trim().length > 0 ||
    sections.experience.length > 0 ||
    sections.education.length > 0 ||
    sections.skills.length > 0 ||
    sections.projects.length > 0 ||
    sections.certifications.length > 0 ||
    sections.languages.length > 0 ||
    sections.interests.length > 0
  );
}

// Render a DOCX buffer from parsed sections, falling back to raw text.
export async function buildDocxBuffer(
  sections: ParsedResumeSections | null,
  rawContent: string
): Promise<Buffer> {
  const hasBody = sections != null && hasStructuredSections(sections);
  const rawChildren = buildRawChildren(rawContent);
  let children: Paragraph[] = [];

  if (sections != null && hasBody) {
    children = buildStructuredChildren(sections);
  } else if (rawChildren.length > 0) {
    if (sections != null) {
      const headerOnly = buildStructuredChildren({
        ...sections,
        summary: "",
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        languages: [],
        interests: [],
      });
      children = [...headerOnly, ...rawChildren];
    } else {
      children = rawChildren;
    }
  } else if (sections != null) {
    children = buildStructuredChildren(sections);
  }

  if (children.length === 0) {
    children = [bodyParagraph("No content available.")];
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Calibri",
            size: 21,
            color: COLORS.ink,
          },
          paragraph: {
            spacing: { after: 60 },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: PAGE_MARGIN_TWIPS,
              right: PAGE_MARGIN_TWIPS,
              bottom: PAGE_MARGIN_TWIPS,
              left: PAGE_MARGIN_TWIPS,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}

// Generate an ATS-friendly DOCX file and record an export activity event.
export async function generateDocxExport(
  userId: string,
  resumeId: string,
  versionId: string
): Promise<ExportedDocument> {
  const target = await loadExportTarget(userId, resumeId, versionId);
  const parsed = target.version.parsedSections
    ? parsedResumeSectionsSchema.safeParse(target.version.parsedSections)
    : null;
  const buffer = await buildDocxBuffer(
    parsed && parsed.success
      ? reconcileProjectPeriods(parsed.data, target.version.content)
      : null,
    target.version.content
  );
  const fileName = buildExportFileName(
    target.resumeTitle,
    target.version.label
  );

  await log(userId, {
    type: "export",
    title: "Exported as DOCX",
    subtitle: `${target.resumeTitle} · ${target.version.label}`,
    label: "Export",
    resumeId: target.resumeId.toString(),
    metadata: {
      format: "docx",
      versionId: target.version._id.toString(),
    },
  });

  return { buffer, fileName };
}

// Record a PDF export event after the client-side PDF download succeeds.
export async function logPdfExport(
  userId: string,
  resumeId: string,
  versionId: string
): Promise<void> {
  const target = await loadExportTarget(userId, resumeId, versionId);

  await log(userId, {
    type: "export",
    title: "Exported as PDF",
    subtitle: `${target.resumeTitle} · ${target.version.label}`,
    label: "Export",
    resumeId: target.resumeId.toString(),
    metadata: {
      format: "pdf",
      versionId: target.version._id.toString(),
    },
  });
}
