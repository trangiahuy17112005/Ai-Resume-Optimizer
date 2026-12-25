import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactElement } from "react";

import regularFontUrl from "../../assets/fonts/BeVietnamPro-Regular.ttf?url";
import boldFontUrl from "../../assets/fonts/BeVietnamPro-Bold.ttf?url";

const PDF_FONT_FAMILY = "BeVietnamProCoverLetter";

Font.register({
  family: PDF_FONT_FAMILY,
  fonts: [
    { src: regularFontUrl, fontWeight: "normal" },
    { src: boldFontUrl, fontWeight: "bold" },
  ],
});

const styles = StyleSheet.create({
  page: {
    paddingTop: 56,
    paddingBottom: 56,
    paddingHorizontal: 64,
    fontSize: 11,
    color: "#111418",
    fontFamily: PDF_FONT_FAMILY,
    backgroundColor: "#FFFFFF",
    lineHeight: 1.5,
  },
  header: {
    marginBottom: 22,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5DF",
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111418",
    marginBottom: 4,
  },
  contact: {
    fontSize: 9.5,
    color: "#5C6470",
  },
  meta: {
    fontSize: 9.5,
    color: "#5C6470",
    marginBottom: 18,
  },
  paragraph: {
    marginBottom: 12,
    fontSize: 11,
    color: "#111418",
  },
});

interface CoverLetterPdfDocumentProps {
  content: string;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  companyName: string;
}

// Render a clean, single-column PDF version of the cover letter.
export function CoverLetterPdfDocument({
  content,
  candidateName,
  candidateEmail,
  jobTitle,
  companyName,
}: CoverLetterPdfDocumentProps): ReactElement {
  const trimmedName = candidateName.trim();
  const trimmedEmail = candidateEmail.trim();
  const paragraphs = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const metaLine =
    companyName.trim().length > 0 && jobTitle.trim().length > 0
      ? `Cover letter · ${jobTitle.trim()} · ${companyName.trim()}`
      : jobTitle.trim().length > 0
        ? `Cover letter · ${jobTitle.trim()}`
        : "Cover letter";

  return (
    <Document title="Cover Letter" author={trimmedName}>
      <Page size="A4" style={styles.page}>
        {(trimmedName.length > 0 || trimmedEmail.length > 0) && (
          <View style={styles.header}>
            {trimmedName.length > 0 && (
              <Text style={styles.name}>{trimmedName}</Text>
            )}
            {trimmedEmail.length > 0 && (
              <Text style={styles.contact}>{trimmedEmail}</Text>
            )}
          </View>
        )}

        <Text style={styles.meta}>{metaLine}</Text>

        {paragraphs.map((paragraph, index) => (
          <Text key={index} style={styles.paragraph}>
            {paragraph}
          </Text>
        ))}
      </Page>
    </Document>
  );
}
