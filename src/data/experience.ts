// Source of truth: public/Daniel_Penaloza_CV.pdf. Keep both in sync.
import type { Locale } from "../i18n";

export interface ExperienceEntry {
  company: string;
  role: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM"; omitted while the role is current. */
  end?: string;
  description: Record<Locale, string>;
  tags: string[];
  logo: string;
  companyUrl: string;
}

export const EXPERIENCE: ExperienceEntry[] = [
  {
    company: "Globant",
    role: "Semi Senior Advanced Web UI Developer",
    start: "2025-11",
    description: {
      en: "Since September 2026 I've worked on REI's checkout, building cart and checkout features in Vue.js and fixing accessibility issues, like giving repeated cart controls unique labels and making sale prices make sense to screen readers. Before that I was on Disney projects, building Next.js interfaces and Hono backend routes and refining accessible UI with design in Figma.",
      es: "Desde septiembre de 2026 trabajo en el checkout de REI: construyo funcionalidades del carrito y del pago con Vue.js y corrijo problemas de accesibilidad, como dar etiquetas únicas a los controles repetidos del carrito y hacer que los precios con descuento se entiendan con lectores de pantalla. Antes estuve en proyectos para Disney, con interfaces en Next.js, rutas de backend en Hono y UI accesible refinada con diseño en Figma.",
    },
    tags: ["Vue.js", "Accessibility", "Next.js", "Hono"],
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
