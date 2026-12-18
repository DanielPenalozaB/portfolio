// Source of truth for the Experience section and the generated CV (src/cv). The site shows
// `description`; the CV shows the more detailed `highlights`.
import type { Locale } from "../i18n";

/** A client project inside a role, shown as a vertical timeline in the entry's details. */
export interface ExperienceProject {
  name: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM"; omitted while the project is current. */
  end?: string;
  description: Record<Locale, string>;
  /** CV bullet points. */
  highlights: Record<Locale, string[]>;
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
  /** CV bullet points. Entries with projects use each project's highlights instead. */
  highlights?: Record<Locale, string[]>;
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
        highlights: {
          en: [
            "Build cart and checkout features in Vue.js for REI's online store.",
            "Fix accessibility issues in the cart, such as unique labels for repeated line-item controls and sale prices that screen readers announce correctly.",
            "Built the page where customers retry a failed payment on their order, with the deadline to fix it and clear error states.",
            "Implement A/B test variants in the cart, such as low-stock messages, and review teammates' merge requests.",
          ],
          es: [
            "Construyo funcionalidades del carrito y del pago con Vue.js para la tienda en línea de REI.",
            "Corrijo problemas de accesibilidad en el carrito, como etiquetas únicas para los controles repetidos de cada producto y precios con descuento que los lectores de pantalla anuncian correctamente.",
            "Construí la página donde los clientes reintentan un pago fallido de su pedido, con la fecha límite para resolverlo y estados de error claros.",
            "Implemento variantes de pruebas A/B en el carrito, como los mensajes de pocas unidades disponibles, y reviso los merge requests del equipo.",
          ],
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
        highlights: {
          en: [
            "Built reusable, performant UI components and pages with React and Next.js, and lightweight backend routes with Hono.",
            "Refined UI/UX with design and product in Figma, keeping it consistent with Disney's brand guidelines and WCAG accessibility standards.",
            "Improved performance and developer experience through bundle-size reductions, monitoring and contributions to shared design-system patterns.",
          ],
          es: [
            "Construí componentes y páginas reutilizables y eficientes con React y Next.js, y rutas de backend ligeras con Hono.",
            "Refiné la UI/UX con diseño y producto en Figma, manteniendo la coherencia con la guía de marca de Disney y los estándares de accesibilidad WCAG.",
            "Mejoré el rendimiento y la experiencia de desarrollo reduciendo el tamaño del bundle, con monitoreo y con aportes a los patrones compartidos del design system.",
          ],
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
    highlights: {
      en: [
        "Developed high-performance interfaces with Next.js and backend services with NestJS.",
        "Built an interface for managing ALS systems on ships, integrated with the onboard systems, working directly with stakeholders.",
        "Created prototypes in Figma and worked in agile teams through peer reviews and knowledge sharing.",
      ],
      es: [
        "Desarrollé interfaces de alto rendimiento con Next.js y servicios de backend con NestJS.",
        "Construí una interfaz para gestionar sistemas ALS en barcos, integrada con los sistemas a bordo, trabajando directamente con los interesados.",
        "Creé prototipos en Figma y trabajé en equipos ágiles con revisiones entre pares e intercambio de conocimiento.",
      ],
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
    highlights: {
      en: [
        "Started as an apprentice in 2021, became IT analyst in 2022 and junior developer in 2024.",
        "Built responsive features with React, Next.js and Astro, and added mobile support with Flutter.",
        "Modernized legacy PHP applications with React and maintained the internal tools behind daily operations.",
        "Managed VPS servers, troubleshooting and system reliability for agencies in Colombia and Spain.",
        "Improved code quality through component patterns, documentation and reviews, and mentored new hires.",
      ],
      es: [
        "Empecé como aprendiz en 2021, pasé a analista de TI en 2022 y a desarrollador junior en 2024.",
        "Construí funcionalidades responsive con React, Next.js y Astro, y agregué soporte móvil con Flutter.",
        "Modernicé aplicaciones PHP heredadas con React y mantuve las herramientas internas de la operación diaria.",
        "Administré servidores VPS, resolví incidencias y mejoré la estabilidad de los sistemas para agencias en Colombia y España.",
        "Mejoré la calidad del código con patrones de componentes, documentación y revisiones, y acompañé a las personas nuevas del equipo.",
      ],
    },
    tags: ["React", "Next.js", "Astro", "Flutter", "PHP"],
    logo: "/icons/spa.svg",
    companyUrl: "https://spagrupoinmobiliario.com/",
  },
];
