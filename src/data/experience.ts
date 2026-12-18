// Source of truth: public/Daniel_Penaloza_CV.pdf. Keep both in sync.
import type { Locale } from "../i18n";

/** A client project inside a role, shown as a vertical timeline in the entry's details. */
export interface ExperienceProject {
  name: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM"; omitted while the project is current. */
  end?: string;
  description: Record<Locale, string>;
  tags: string[];
}

export interface ExperienceEntry {
  company: string;
  role: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM"; omitted while the role is current. */
  end?: string;
  description: Record<Locale, string>;
  tags: string[];
  /** Newest first. When present, the details show these instead of the tags. */
  projects?: ExperienceProject[];
  logo: string;
  companyUrl: string;
}

export const EXPERIENCE: ExperienceEntry[] = [
  {
    company: "Globant",
    role: "Semi Senior Advanced Web UI Developer",
    start: "2025-11",
    description: {
      en: "Web UI developer on client teams, building accessible front ends for large consumer brands.",
      es: "Desarrollador Web UI en equipos de clientes, construyendo frontends accesibles para grandes marcas de consumo.",
    },
    tags: ["Vue.js", "Next.js", "Hono", "Accessibility"],
    projects: [
      {
        name: "REI",
        start: "2026-09",
        description: {
          en: "Building cart and checkout features in Vue.js and fixing accessibility issues, like giving repeated cart controls unique labels and making sale prices make sense to screen readers.",
          es: "Construyo funcionalidades del carrito y del pago con Vue.js y corrijo problemas de accesibilidad, como dar etiquetas únicas a los controles repetidos del carrito y hacer que los precios con descuento se entiendan con lectores de pantalla.",
        },
        tags: ["Vue.js", "Accessibility"],
      },
      {
        name: "Disney",
        start: "2025-11",
        end: "2026-09",
        description: {
          en: "Built Next.js interfaces and Hono backend routes, and refined accessible UI with design and product in Figma.",
          es: "Construí interfaces en Next.js y rutas de backend en Hono, y refiné UI accesible con diseño y producto en Figma.",
        },
        tags: ["Next.js", "Hono", "TypeScript", "Figma"],
      },
    ],
    logo: "/icons/globant.svg",
    companyUrl: "https://globant.com",
  },
  {
    company: "Rootstack",
    role: "Mid Full Stack Developer",
    start: "2024-06",
    end: "2025-11",
    description: {
      en: "Built web apps with Next.js front ends and NestJS services, including an interface for managing ALS systems on ships, connected to the onboard systems. I prototyped in Figma before building and worked in agile teams with peer code reviews.",
      es: "Construí aplicaciones web con frontends en Next.js y servicios en NestJS, entre ellas una interfaz para gestionar sistemas ALS en barcos, conectada a los sistemas a bordo. Prototipaba en Figma antes de construir y trabajé en equipos ágiles con revisiones de código entre pares.",
    },
    tags: ["Next.js", "NestJS", "TypeScript", "Figma"],
    logo: "/icons/rootstack.svg",
    companyUrl: "https://rootstack.com",
  },
  {
    company: "Sociedad Privada del Alquiler",
    role: "Junior Developer",
    // Apprentice (2021-10), IT Analyst (2022-04) and Junior Developer (2024-02), shown as one entry.
    start: "2021-10",
    end: "2024-06",
    description: {
      en: "Started as an apprentice and grew into IT analyst and then developer for a real estate group in Colombia and Spain. I modernized legacy PHP apps with React, built modules in Next.js and Astro, worked on the Flutter mobile app, handled VPS support and mentored new hires.",
      es: "Empecé como aprendiz y pasé a analista de TI y luego a desarrollador en un grupo inmobiliario con presencia en Colombia y España. Modernicé aplicaciones PHP heredadas con React, construí módulos en Next.js y Astro, trabajé en la app móvil en Flutter, di soporte a servidores VPS y acompañé a las personas nuevas del equipo.",
    },
    tags: ["React", "Next.js", "Astro", "Flutter", "PHP"],
    logo: "/icons/spa.svg",
    companyUrl: "https://spagrupoinmobiliario.com/",
  },
];
