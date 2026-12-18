// The CV as a react-pdf document. Rendered to a PDF at build time by src/cv/render.ts;
// nothing here ships to the browser.
import {
  Document,
  Image,
  Link as PdfLink,
  Page,
  StyleSheet,
  Text as PdfText,
  View,
} from "@react-pdf/renderer";
import { Children, type ComponentProps, type ReactNode } from "react";
import { CERTIFICATES } from "../data/certificates";
import {
  CV_EDUCATION,
  CV_LABELS,
  CV_LANGUAGES,
  CV_PROFILE,
  CV_SKILLS,
} from "../data/cv";
import { EXPERIENCE } from "../data/experience";
import type { Locale } from "../i18n";
import { totalMonths } from "../utils/experience";

// DM Sans draws "fi", "fl" and "ff" as single ligature glyphs, and react-pdf maps those glyphs
// back to just "f" in the text layer, so copied text and ATS parsers read "Profle". A
// zero-width non-joiner after the "f" stops the ligature without changing how it looks.
const unligate = (node: ReactNode): ReactNode =>
  typeof node === "string"
    ? node.replace(/f(?=[fil])/g, "f\u200C")
    : Array.isArray(node)
      ? node.map(unligate)
      : node;

// PdfText's props are a union with SVG text; only the regular text props are used here.
type TextProps = Extract<
  ComponentProps<typeof PdfText>,
  { children?: ReactNode }
>;

function Text(props: TextProps) {
  return <PdfText {...props}>{unligate(props.children)}</PdfText>;
}

function Link(props: ComponentProps<typeof PdfLink>) {
  return <PdfLink {...props}>{unligate(props.children)}</PdfLink>;
}

const INK = "#292524"; // stone-800
const MUTED = "#57534e"; // stone-600
const SOFT = "#78716c"; // stone-500
const ACCENT = "#52757A"; // the site's accessible teal
const BAND = "#e7e5e4"; // stone-200
const BAR = "#f5f5f4"; // stone-100

const s = StyleSheet.create({
  page: {
    fontFamily: "DM Sans",
    fontSize: 9.5,
    lineHeight: 1.45,
    color: MUTED,
    paddingBottom: 36,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    backgroundColor: BAND,
    paddingVertical: 26,
    paddingHorizontal: 40,
  },
  photo: { width: 84, height: 84, borderRadius: 10, objectFit: "cover" },
  name: {
    fontFamily: "DM Serif Display",
    fontSize: 26,
    color: INK,
    lineHeight: 1.1,
  },
  headline: { fontSize: 12, color: MUTED, marginTop: 2 },
  contact: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
    fontSize: 9,
  },
  link: { color: ACCENT, textDecoration: "none" },
  body: { paddingHorizontal: 40, paddingTop: 6 },
  bar: {
    backgroundColor: BAR,
    textAlign: "center",
    fontWeight: 600,
    fontSize: 10.5,
    color: INK,
    paddingVertical: 3,
    marginTop: 14,
    marginBottom: 8,
  },
  row: { flexDirection: "row", gap: 14, marginBottom: 10 },
  when: { width: 104, fontSize: 9, color: SOFT },
  what: { flex: 1 },
  title: { fontWeight: 600, color: INK, fontSize: 10.5 },
  subtitle: { color: MUTED },
  project: { marginTop: 5 },
  projectHead: { flexDirection: "row", gap: 6, alignItems: "baseline" },
  projectName: { fontWeight: 600, color: INK },
  projectWhen: { fontSize: 8.5, color: SOFT },
  bullet: { flexDirection: "row", gap: 5, marginTop: 2 },
  dot: { width: 6, color: ACCENT },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: 4 },
  cell: { width: "50%", paddingRight: 10 },
  skillRow: { flexDirection: "row", marginBottom: 3 },
  skillGroup: { width: 84, fontWeight: 600, color: INK },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((item) => (
        <View style={s.bullet} wrap={false}>
          <Text style={s.dot}>•</Text>
          <Text style={{ flex: 1 }}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  // The heading travels with the first item, so it is never left alone at the bottom of a page.
  const [first, ...rest] = Children.toArray(children);
  return (
    <View>
      <View wrap={false}>
        <Text style={s.bar}>{title}</Text>
        {first}
      </View>
      {rest}
    </View>
  );
}

export function CvDocument({
  locale,
  photo,
}: {
  locale: Locale;
  photo: Buffer;
}) {
  const labels = CV_LABELS[locale];
  const monthYear = new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const fmt = (ym: string) => monthYear.format(new Date(`${ym}-01T00:00:00Z`));
  const range = (start: string, end?: string, expected?: boolean) =>
    `${fmt(start)} – ${end ? fmt(end) : labels.present}${expected ? ` (${labels.expected})` : ""}`;
  const years = Math.floor(totalMonths(EXPERIENCE) / 12);

  return (
    <Document
      title={`${CV_PROFILE.name} – CV`}
      author={CV_PROFILE.name}
      subject={CV_PROFILE.headline[locale]}
      language={locale}
    >
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          <Image style={s.photo} src={{ data: photo, format: "jpg" }} />
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{CV_PROFILE.name}</Text>
            <Text style={s.headline}>{CV_PROFILE.headline[locale]}</Text>
            <View style={s.contact}>
              <Link style={s.link} src={`mailto:${CV_PROFILE.email}`}>
                {CV_PROFILE.email}
              </Link>
              <Text>{CV_PROFILE.location}</Text>
            </View>
            <View style={[s.contact, { marginTop: 3 }]}>
              {CV_PROFILE.links.map((link) => (
                <Link style={s.link} src={link.url}>
                  {link.label}
                </Link>
              ))}
            </View>
          </View>
        </View>

        <View style={s.body}>
          <Section title={labels.profile}>
            <Text>
              {CV_PROFILE.summary[locale].replace("{years}", String(years))}
            </Text>
          </Section>

          <Section title={labels.experience}>
            {EXPERIENCE.map((entry) => (
              <View style={s.row}>
                <Text style={s.when}>{range(entry.start, entry.end)}</Text>
                <View style={s.what}>
                  <Link style={[s.title, s.link]} src={entry.companyUrl}>
                    {entry.company}
                  </Link>
                  <Text style={s.subtitle}>{entry.role}</Text>
                  {entry.projects
                    ? entry.projects.map((project) => (
                        <View style={s.project} wrap={false}>
                          <View style={s.projectHead}>
                            <Text style={s.projectName}>{project.name}</Text>
                            <Text style={s.projectWhen}>
                              {range(project.start, project.end)}
                            </Text>
                          </View>
                          <Bullets items={project.highlights[locale]} />
                        </View>
                      ))
                    : entry.highlights && (
                        <Bullets items={entry.highlights[locale]} />
                      )}
                </View>
              </View>
            ))}
          </Section>

          <Section title={labels.education}>
            {CV_EDUCATION.map((item) => (
              <View style={s.row} wrap={false}>
                <Text style={s.when}>
                  {range(item.start, item.end, item.expected)}
                </Text>
                <View style={s.what}>
                  <Text style={s.title}>{item.title[locale]}</Text>
                  <Link style={[s.subtitle, s.link]} src={item.url}>
                    {item.school}
                  </Link>
                  <Bullets items={item.details[locale]} />
                </View>
              </View>
            ))}
          </Section>

          <View wrap={false}>
            <Section title={labels.skills}>
              {CV_SKILLS.map((skill) => (
                <View style={s.skillRow}>
                  <Text style={s.skillGroup}>{skill.group[locale]}</Text>
                  <Text style={{ flex: 1 }}>{skill.items.join(", ")}</Text>
                </View>
              ))}
            </Section>
          </View>

          <View style={{ flexDirection: "row", gap: 20 }} wrap={false}>
            <View style={{ flex: 1 }}>
              <Section title={labels.languages}>
                {CV_LANGUAGES.map((language) => (
                  <Text>
                    <Text style={s.projectName}>{language.name[locale]}</Text>
                    {` · ${language.level[locale]}`}
                  </Text>
                ))}
              </Section>
            </View>
            <View style={{ flex: 1 }}>
              <Section title={labels.certificates}>
                {CERTIFICATES.map((cert) =>
                  cert.url ? (
                    <Link style={s.link} src={cert.url}>
                      {`${cert.fullName ?? cert.name} · ${cert.issuer}`}
                    </Link>
                  ) : (
                    <Text>{`${cert.fullName ?? cert.name} · ${cert.issuer}`}</Text>
                  ),
                )}
              </Section>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
