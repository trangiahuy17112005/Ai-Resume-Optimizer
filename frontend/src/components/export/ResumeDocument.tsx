import {
  Document,
  Page,
  Text,
  View,
  Link,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { ReactElement, ReactNode } from "react";

import regularFontUrl from "../../assets/fonts/BeVietnamPro-Regular.ttf?url";
import boldFontUrl from "../../assets/fonts/BeVietnamPro-Bold.ttf?url";
import type { User } from "../../types/auth";

const PDF_FONT_FAMILY = "BeVietnamPro";

Font.register({
  family: PDF_FONT_FAMILY,
  fonts: [
    { src: regularFontUrl, fontWeight: "normal" },
    { src: boldFontUrl, fontWeight: "bold" },
  ],
});

const C = {
  ink: "#111418",
  inkMuted: "#5C6470",
  accent: "#2F4A3A",
  hairline: "#E5E5DF",
  bg: "#FFFFFF",
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 56,
    paddingBottom: 56,
    paddingHorizontal: 56,
    fontSize: 10.25,
    color: C.ink,
    fontFamily: PDF_FONT_FAMILY,
    backgroundColor: C.bg,
    lineHeight: 1.5,
  },

  // header
  headerWrap: {
    marginBottom: 22,
  },
  name: {
    fontSize: 26,
    fontFamily: PDF_FONT_FAMILY,
    fontWeight: "bold",
    letterSpacing: -0.6,
    color: C.ink,
    lineHeight: 1.15,
    marginBottom: 6,
  },
  title: {
    fontSize: 11.5,
    fontFamily: PDF_FONT_FAMILY,
    color: C.accent,
    letterSpacing: 0.4,
    lineHeight: 1.3,
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    fontSize: 9.5,
    color: C.inkMuted,
    marginTop: 2,
  },
  contactItem: {
    marginRight: 14,
    marginBottom: 3,
  },
  contactSep: {
    color: C.hairline,
    marginRight: 14,
  },
  link: {
    color: C.accent,
    textDecoration: "none",
  },
  rule: {
    marginTop: 14,
    height: 1,
    backgroundColor: C.hairline,
  },

  // sections
  section: {
    marginTop: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionHeaderText: {
    fontSize: 9,
    fontFamily: PDF_FONT_FAMILY,
    fontWeight: "bold",
    letterSpacing: 1.6,
    color: C.accent,
    textTransform: "uppercase",
  },
  sectionHeaderLine: {
    flex: 1,
    height: 0.6,
    backgroundColor: C.hairline,
    marginLeft: 10,
  },

  // summary
  summary: {
    fontSize: 10.25,
    lineHeight: 1.55,
    color: C.ink,
  },

  // experience
  expItem: {
    marginBottom: 14,
  },
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 1,
  },
  expRole: {
    fontSize: 11,
    fontFamily: PDF_FONT_FAMILY,
    fontWeight: "bold",
    color: C.ink,
  },
  expPeriod: {
    fontSize: 9.5,
    color: C.inkMuted,
    fontFamily: PDF_FONT_FAMILY,
  },
  expCompanyLine: {
    fontSize: 10,
    color: C.inkMuted,
    marginBottom: 5,
  },
  expCompany: {
    fontFamily: PDF_FONT_FAMILY,
    fontWeight: "bold",
    color: C.accent,
  },
  bullet: {
    flexDirection: "row",
    marginBottom: 3,
    paddingLeft: 2,
  },
  bulletDot: {
    width: 2.5,
    height: 2.5,
    borderRadius: 1.25,
    backgroundColor: C.accent,
    marginRight: 9,
    marginTop: 6,
  },
  bulletText: {
    flex: 1,
    fontSize: 10.25,
    lineHeight: 1.5,
    color: C.ink,
  },

  // education
  eduItem: {
    marginBottom: 8,
  },
  eduRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  eduDegree: {
    fontSize: 10.5,
    fontFamily: PDF_FONT_FAMILY,
    fontWeight: "bold",
    color: C.ink,
  },
  eduMeta: {
    fontSize: 9.5,
    color: C.inkMuted,
  },
  eduSchool: {
    fontSize: 10,
    color: C.accent,
    marginTop: 1,
  },

  // projects
  projItem: {
    marginBottom: 10,
  },
  projHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 1,
  },
  projName: {
    flex: 1,
    paddingRight: 12,
    fontSize: 10.75,
    fontFamily: PDF_FONT_FAMILY,
    fontWeight: "bold",
    color: C.ink,
  },
  projPeriod: {
    flexShrink: 0,
    fontSize: 9.5,
    color: C.inkMuted,
    fontFamily: PDF_FONT_FAMILY,
    textAlign: "right",
  },
  projTech: {
    fontSize: 9.5,
    color: C.accent,
    lineHeight: 1.4,
    marginBottom: 4,
  },
  projDesc: {
    fontSize: 10.25,
    color: C.ink,
    lineHeight: 1.5,
  },
  projLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 3,
  },
  projLink: {
    fontSize: 9,
    color: C.accent,
    marginRight: 10,
    textDecoration: "none",
  },

  // skills
  skillsText: {
    fontSize: 10.25,
    lineHeight: 1.5,
    color: C.ink,
  },

  // certifications
  certItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 5,
  },
  certName: {
    fontSize: 10.25,
    fontFamily: PDF_FONT_FAMILY,
    fontWeight: "bold",
    color: C.ink,
  },
  certMeta: {
    fontSize: 9.5,
    color: C.inkMuted,
  },

  // two-column tail (languages + interests)
  twoCol: {
    flexDirection: "row",
    gap: 24,
  },
  colHalf: {
    flex: 1,
  },
  pillLine: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
  },
  pill: {
    fontSize: 9.75,
    color: C.ink,
    marginRight: 10,
    marginBottom: 3,
  },

  // footer
  footer: {
    position: "absolute",
    bottom: 22,
    left: 56,
    right: 56,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8.25,
    color: C.inkMuted,
    paddingTop: 8,
    borderTopWidth: 0.6,
    borderTopColor: C.hairline,
  },
});

interface ParsedLink {
  label?: string;
  url?: string;
}

interface ParsedBasics {
  name?: string;
  email?: string;
  title?: string;
  location?: string;
  phone?: string;
  links?: ParsedLink[];
}

interface ParsedExperience {
  role?: string;
  period?: string;
  company?: string;
  location?: string;
  bullets?: string[];
}

interface ParsedProject {
  name?: string;
  tech?: string[];
  period?: string;
  date?: string;
  bullets?: string[];
  description?: string;
  link?: string;
  url?: string;
  links?: ParsedLink[];
}

interface ParsedEducation {
  degree?: string;
  period?: string;
  school?: string;
  location?: string;
  details?: string;
}

interface ParsedCertification {
  name?: string;
  issuer?: string;
  year?: string;
}

interface ParsedSections {
  basics?: ParsedBasics;
  summary?: string;
  experience?: ParsedExperience[];
  projects?: ParsedProject[];
  education?: ParsedEducation[];
  skills?: string[];
  certifications?: ParsedCertification[];
  languages?: string[];
  interests?: string[];
}

interface ResumeVersionWithSections {
  id?: string;
  content?: string;
  parsedSections?: ParsedSections;
}

interface ResumeDocumentProps {
  user?: User | null;
  version?: ResumeVersionWithSections | null;
  title?: string;
}

interface SectionHeaderProps {
  children: ReactNode;
}

interface BulletProps {
  children: ReactNode;
}

interface ContactItemProps {
  children: ReactNode;
  href?: string;
}

function SectionHeader({ children }: SectionHeaderProps): ReactElement {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{children}</Text>
      <View style={styles.sectionHeaderLine} />
    </View>
  );
}

function Bullet({ children }: BulletProps): ReactElement {
  return (
    <View style={styles.bullet} wrap={false}>
      <View style={styles.bulletDot} />
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function ContactItem({ children, href }: ContactItemProps): ReactElement {
  if (href) {
    return (
      <Link src={href} style={[styles.contactItem, styles.link]}>
        {children}
      </Link>
    );
  }

  return <Text style={styles.contactItem}>{children}</Text>;
}

function shortenUrl(url: string): string {
  return url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
}

export function ResumeDocument({
  user,
  version,
  title,
}: ResumeDocumentProps): ReactElement {
  const p = (version && version.parsedSections) || {};
  const basics = p.basics || {};

  const basicsName = basics.name ? basics.name.trim() : "";
  const userName = user ? user.name : "";
  const displayName = basicsName || userName || "Your Name";

  const basicsEmail = basics.email ? basics.email.trim() : "";
  const userEmail = user ? user.email : "";
  const displayEmail = basicsEmail || userEmail || "";

  const links = basics.links ? basics.links : [];
  const experience = p.experience ? p.experience : [];
  const projects = p.projects ? p.projects : [];
  const education = p.education ? p.education : [];
  const skills = p.skills ? p.skills : [];
  const certifications = p.certifications ? p.certifications : [];
  const languages = p.languages ? p.languages : [];
  const interests = p.interests ? p.interests : [];
  const rawContent = version && version.content ? version.content.trim() : "";
  const hasStructuredSections =
    Boolean(p.summary && p.summary.trim().length > 0) ||
    experience.length > 0 ||
    projects.length > 0 ||
    education.length > 0 ||
    skills.length > 0 ||
    certifications.length > 0 ||
    languages.length > 0 ||
    interests.length > 0;
  const showRawContent = !hasStructuredSections && rawContent.length > 0;

  return (
    <Document title={title || displayName || "Resume"} author={displayName}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerWrap}>
          <Text style={styles.name}>{displayName}</Text>
          {basics.title ? (
            <Text style={styles.title}>{basics.title}</Text>
          ) : null}

          <View style={styles.contactRow}>
            {basics.location ? (
              <ContactItem>{basics.location}</ContactItem>
            ) : null}
            {displayEmail ? (
              <ContactItem href={`mailto:${displayEmail}`}>
                {displayEmail}
              </ContactItem>
            ) : null}
            {basics.phone ? <ContactItem>{basics.phone}</ContactItem> : null}
            {links.map((l, i) => (
              <ContactItem key={i} href={l.url}>
                {l.label || shortenUrl(l.url || "")}
              </ContactItem>
            ))}
          </View>

          <View style={styles.rule} />
        </View>

        {/* Summary */}
        {p.summary ? (
          <View style={styles.section}>
            <SectionHeader>Summary</SectionHeader>
            <Text style={styles.summary}>{p.summary}</Text>
          </View>
        ) : null}

        {/* Experience */}
        {experience.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader>Experience</SectionHeader>
            {experience.map((exp, i) => (
              <View key={i} style={styles.expItem} wrap={false}>
                <View style={styles.expHeader}>
                  <Text style={styles.expRole}>{exp.role || "Role"}</Text>
                  {exp.period ? (
                    <Text style={styles.expPeriod}>{exp.period}</Text>
                  ) : null}
                </View>
                {(exp.company || exp.location) && (
                  <Text style={styles.expCompanyLine}>
                    {exp.company ? (
                      <Text style={styles.expCompany}>{exp.company}</Text>
                    ) : null}
                    {exp.company && exp.location ? "  ·  " : ""}
                    {exp.location || ""}
                  </Text>
                )}
                {(exp.bullets ? exp.bullets : []).map((b, j) => (
                  <Bullet key={j}>{b}</Bullet>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {/* Projects */}
        {projects.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader>Projects</SectionHeader>
            {projects.map((proj, i) => {
              const period = proj.period || proj.date;
              const projLinks = [...(proj.links ?? [])];
              const directUrl = proj.link || proj.url;
              if (directUrl && !projLinks.some((l) => l.url === directUrl)) {
                projLinks.push({ label: "Repository / Demo", url: directUrl });
              }

              return (
                <View key={i} style={styles.projItem} wrap={false}>
                  <View style={styles.projHeader}>
                    <Text style={styles.projName}>{proj.name}</Text>
                    {period ? (
                      <Text style={styles.projPeriod}>{period}</Text>
                    ) : null}
                  </View>
                  {proj.tech && proj.tech.length > 0 ? (
                    <Text style={styles.projTech}>
                      {proj.tech.join(" · ")}
                    </Text>
                  ) : null}
                  {proj.bullets && proj.bullets.length > 0 ? (
                    proj.bullets.map((b, j) => <Bullet key={j}>{b}</Bullet>)
                  ) : proj.description ? (
                    <Text style={styles.projDesc}>{proj.description}</Text>
                  ) : null}
                  {projLinks.length > 0 ? (
                    <View style={styles.projLinks}>
                      {projLinks.map((l, j) => (
                        <Link key={j} src={l.url} style={styles.projLink}>
                          {l.label || shortenUrl(l.url || "")}
                        </Link>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}

        {/* Education */}
        {education.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader>Education</SectionHeader>
            {education.map((edu, i) => (
              <View key={i} style={styles.eduItem} wrap={false}>
                <View style={styles.eduRow}>
                  <Text style={styles.eduDegree}>{edu.degree}</Text>
                  {edu.period ? (
                    <Text style={styles.eduMeta}>{edu.period}</Text>
                  ) : null}
                </View>
                <Text style={styles.eduSchool}>
                  {edu.school}
                  {edu.location ? ` · ${edu.location}` : ""}
                </Text>
                {edu.details ? (
                  <Text style={[styles.eduMeta, { marginTop: 2 }]}>
                    {edu.details}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Skills */}
        {skills.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader>Skills</SectionHeader>
            <Text style={styles.skillsText}>{skills.join(", ")}</Text>
          </View>
        ) : null}

        {/* Certifications */}
        {certifications.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader>Certifications</SectionHeader>
            {certifications.map((c, i) => (
              <View key={i} style={styles.certItem} wrap={false}>
                <Text>
                  <Text style={styles.certName}>{c.name}</Text>
                  {c.issuer ? (
                    <Text style={styles.certMeta}> · {c.issuer}</Text>
                  ) : null}
                </Text>
                {c.year ? <Text style={styles.certMeta}>{c.year}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Languages + Interests two-column */}
        {(languages.length > 0 || interests.length > 0) && (
          <View style={[styles.section, styles.twoCol]}>
            {languages.length > 0 && (
              <View style={styles.colHalf}>
                <SectionHeader>Languages</SectionHeader>
                <View style={styles.pillLine}>
                  {languages.map((l, i) => (
                    <Text key={i} style={styles.pill}>
                      {l}
                    </Text>
                  ))}
                </View>
              </View>
            )}
            {interests.length > 0 && (
              <View style={styles.colHalf}>
                <SectionHeader>Interests</SectionHeader>
                <View style={styles.pillLine}>
                  {interests.map((l, i) => (
                    <Text key={i} style={styles.pill}>
                      {l}
                    </Text>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}

        {showRawContent && (
          <View style={styles.section}>
            <SectionHeader>Resume</SectionHeader>
            <Text style={styles.summary}>{rawContent}</Text>
          </View>
        )}

        <View style={styles.footer} fixed>
          <Text>{displayName}</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
