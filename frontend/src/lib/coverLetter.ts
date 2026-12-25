import type { CoverLetterTone } from "../services/coverLetters";

export interface CoverLetterToneOption {
  value: CoverLetterTone;
  label: string;
  description: string;
}

export const COVER_LETTER_TONES: CoverLetterToneOption[] = [
  {
    value: "professional",
    label: "Professional",
    description: "Polished and confident — works for most roles",
  },
  {
    value: "formal",
    label: "Formal",
    description: "Traditional and respectful — good for conservative industries",
  },
  {
    value: "creative",
    label: "Creative",
    description: "Warm and personable — shows personality",
  },
];

export function coverLetterToneLabel(tone: CoverLetterTone): string {
  if (tone === "formal") {
    return "Formal";
  }

  if (tone === "creative") {
    return "Creative";
  }

  return "Professional";
}
