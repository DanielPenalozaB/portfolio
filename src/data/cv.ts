// Everything in the generated CV that isn't work experience (that comes from experience.ts).
import type { Locale } from "../i18n";

type Localized<T = string> = Record<Locale, T>;

export const CV_FILE_NAME = "Daniel_Penaloza_CV.pdf";

export const CV_PROFILE = {
  name: "Daniel Peñaloza",
  headline: {
    en: "Semi Senior Full Stack Web Developer",
    es: "Desarrollador Web Full Stack Semi Senior",
  } satisfies Localized,
  location: "Cali, Colombia",
  email: "juandanielpenalozabrito@gmail.com",
  links: [
    { label: "danielpenalozab.com", url: "https://danielpenalozab.com" },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/juan-daniel-pe%C3%B1aloza-brito/",
    },
    { label: "GitHub", url: "https://github.com/DanielPenalozaB" },
  ],
  /** `{years}` is replaced with the whole years of experience from experience.ts. */
  summary: {
    en: "Full stack web developer with {years}+ years of experience building accessible, fast interfaces. At Globant I work on REI's checkout with Vue.js, after building Disney experiences with Next.js and Hono. Comfortable across TypeScript, Node.js, NestJS and PostgreSQL, with a focus on accessibility, design systems and mentoring.",
    es: "Desarrollador web full stack con más de {years} años de experiencia construyendo interfaces accesibles y rápidas. En Globant trabajo en el checkout de REI con Vue.js, después de construir experiencias para Disney con Next.js y Hono. Me muevo con soltura entre TypeScript, Node.js, NestJS y PostgreSQL, con foco en accesibilidad, design systems y mentoría.",
  } satisfies Localized,
};

export interface CvEducation {
  title: Localized;
  school: string;
  url: string;
  start: string;
  end: string;
  /** Shown next to the end date while the degree is in progress. */
  expected?: boolean;
  details: Localized<string[]>;
}

export const CV_EDUCATION: CvEducation[] = [
  {
    title: {
      en: "B.Sc. in Systems Engineering",
      es: "Ingeniería de Sistemas",
    },
    school: "Institución Universitaria Antonio José Camacho",
    url: "https://www.uniajc.edu.co/",
    start: "2023-01",
    end: "2027-04",
    expected: true,
    details: {
      en: [
        "Coursework: Software Engineering, Data Structures & Algorithms, Databases, Web Development.",
        "Thesis: RecoAgua, a full stack platform (Next.js, NestJS, PostgreSQL) with interactive learning guides that raise awareness of water stewardship and rainwater harvesting in Cali.",
      ],
      es: [
        "Asignaturas: Ingeniería de Software, Estructuras de Datos y Algoritmos, Bases de Datos, Desarrollo Web.",
        "Tesis: RecoAgua, una plataforma full stack (Next.js, NestJS, PostgreSQL) con guías interactivas que promueven el cuidado del agua y la recolección de agua lluvia en Cali.",
      ],
    },
  },
  {
    title: {
      en: "Technologist in Analysis and Development of Information Systems",
      es: "Tecnólogo en Análisis y Desarrollo de Sistemas de Información",
    },
    school: "SENA",
    url: "https://www.sena.edu.co/",
    start: "2020-10",
    end: "2022-10",
    details: {
      en: [
        "Software development, systems analysis and database management, with hands-on full stack projects.",
        "Capstone: a CRUD web application for business workflows with a JavaScript front end and SQL persistence.",
      ],
      es: [
        "Desarrollo de software, análisis de sistemas y gestión de bases de datos, con proyectos prácticos full stack.",
        "Proyecto final: una aplicación web CRUD para flujos de negocio con frontend en JavaScript y persistencia en SQL.",
      ],
    },
  },
];

export const CV_LANGUAGES: { name: Localized; level: Localized }[] = [
  {
    name: { en: "Spanish", es: "Español" },
    level: { en: "Native", es: "Nativo" },
  },
  {
    name: { en: "English", es: "Inglés" },
    level: { en: "C1 Advanced (EF SET)", es: "C1 Avanzado (EF SET)" },
  },
];

export const CV_SKILLS: { group: Localized; items: string[] }[] = [
  {
    group: { en: "Frontend", es: "Frontend" },
    items: [
      "React",
      "Next.js",
      "Vue.js",
      "Astro",
      "SvelteKit",
      "Angular",
      "TypeScript",
    ],
  },
  {
    group: { en: "Backend", es: "Backend" },
    items: [
      "Node.js",
      "NestJS",
      "Hono",
      "Express",
      "Django",
      "Flask",
      "Spring Boot",
      "Go",
      "PostgreSQL",
    ],
  },
  { group: { en: "Mobile", es: "Móvil" }, items: ["Flutter", "React Native"] },
  {
    group: { en: "Testing", es: "Pruebas" },
    items: ["Jest", "Vitest", "Playwright", "React Testing Library"],
  },
  {
    group: { en: "Tools", es: "Herramientas" },
    items: ["Docker", "Git", "Figma", "WCAG"],
  },
];

export const CV_LABELS = {
  en: {
    profile: "Profile",
    experience: "Professional Experience",
    education: "Education",
    certificates: "Certificates",
    languages: "Languages",
    skills: "Skills",
    present: "Present",
    expected: "expected",
  },
  es: {
    profile: "Perfil",
    experience: "Experiencia Profesional",
    education: "Educación",
    certificates: "Certificados",
    languages: "Idiomas",
    skills: "Habilidades",
    present: "Actualidad",
    expected: "prevista",
  },
} satisfies Localized<Record<string, string>>;
