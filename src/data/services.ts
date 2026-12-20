import type { Locale } from "../i18n";

interface Item {
  title: string;
  text: string;
}

interface ServicesContent {
  title: string;
  description: string;
  heading: string;
  intro: string;
  offersHeading: string;
  offers: Item[];
  stepsHeading: string;
  steps: Item[];
  workHeading: string;
  workIntro: string;
  contactHeading: string;
  contactText: string;
  contactButton: string;
  emailSubject: string;
}

/** Case studies shown on the page, by file name in src/content/projects. */
export const SERVICES_PROJECTS = ["ecommerce", "recoagua"];

export const SERVICES: Record<Locale, ServicesContent> = {
  en: {
    title: "Work with me | Daniel Peñaloza",
    description:
      "Online stores, web apps and websites for small businesses, built by a full stack developer in Cali, Colombia. In English or Spanish.",
    heading: "Online stores and web apps for small businesses",
    intro:
      "I'm Daniel, a full stack developer in Cali, Colombia. I can take your project from the first sketch to a live site, wherever you are, in English or Spanish.",
    offersHeading: "What I can build for you",
    offers: [
      {
        title: "Online stores",
        text: "Your catalog, stock, discounts and shipping in a store that's easy to use on a phone, with an admin where you change products and prices yourself.",
      },
      {
        title: "Web apps and websites",
        text: "A booking system, a tool for your team, a customer portal or a company website, built around the way you already work.",
      },
      {
        title: "Accessibility and speed review",
        text: "I test the site you already have and send you a list of what slows it down or keeps people from using it, with the most important fixes first. I can make the fixes too.",
      },
    ],
    stepsHeading: "How it works",
    steps: [
      {
        title: "We talk",
        text: "You tell me what you need, who it's for and when you need it.",
      },
      {
        title: "You get a written proposal",
        text: "It says what's included, the price and the dates. Work starts once you agree.",
      },
      {
        title: "You try it as it grows",
        text: "I build in stages, and you get a private link to use each one and tell me what to change.",
      },
      {
        title: "We launch, and it's yours",
        text: "The code, the domain and the accounts are in your name.",
      },
    ],
    workHeading: "Related work",
    workIntro:
      "YS Chic is the store I'm building for my family's skincare and makeup business. It isn't open yet. RecoAgua is my engineering thesis, a platform that helps households in Cali use rainwater.",
    contactHeading: "Tell me about your project",
    contactText:
      "Write me a few lines about what you need. If you already have a site, include the link.",
    contactButton: "Send me an email",
    emailSubject: "A project for you",
  },
  es: {
    title: "Trabaja conmigo | Daniel Peñaloza",
    description:
      "Tiendas en línea, aplicaciones y sitios web para negocios pequeños, hechos por un desarrollador full stack en Cali, Colombia. En español o inglés.",
    heading: "Tiendas en línea y aplicaciones web para negocios pequeños",
    intro:
      "Soy Daniel, desarrollador full stack en Cali, Colombia. Puedo llevar tu proyecto desde el primer boceto hasta un sitio publicado, estés donde estés, en español o inglés.",
    offersHeading: "Qué puedo construir para ti",
    offers: [
      {
        title: "Tiendas en línea",
        text: "Tu catálogo, inventario, descuentos y envíos en una tienda fácil de usar desde el celular, con un panel donde tú cambias los productos y los precios.",
      },
      {
        title: "Aplicaciones y sitios web",
        text: "Un sistema de reservas, una herramienta para tu equipo, un portal para clientes o el sitio de tu empresa, pensados para la forma en que ya trabajas.",
      },
      {
        title: "Revisión de accesibilidad y velocidad",
        text: "Pruebo el sitio que ya tienes y te envío una lista de lo que lo hace lento o impide que algunas personas lo usen, con lo más importante primero. También puedo hacer las correcciones.",
      },
    ],
    stepsHeading: "Cómo funciona",
    steps: [
      {
        title: "Hablamos",
        text: "Me cuentas qué necesitas, para quién es y para cuándo.",
      },
      {
        title: "Recibes una propuesta por escrito",
        text: "Dice qué incluye, el precio y las fechas. El trabajo empieza cuando estés de acuerdo.",
      },
      {
        title: "Lo pruebas mientras crece",
        text: "Construyo por etapas, y recibes un enlace privado para usar cada una y decirme qué cambiar.",
      },
      {
        title: "Lo publicamos y es tuyo",
        text: "El código, el dominio y las cuentas quedan a tu nombre.",
      },
    ],
    workHeading: "Trabajos relacionados",
    workIntro:
      "YS Chic es la tienda que estoy construyendo para el negocio de skincare y maquillaje de mi familia. Todavía no está abierta. RecoAgua es mi tesis de ingeniería, una plataforma que ayuda a los hogares de Cali a aprovechar el agua lluvia.",
    contactHeading: "Cuéntame sobre tu proyecto",
    contactText:
      "Escríbeme unas líneas sobre lo que necesitas. Si ya tienes un sitio, incluye el enlace.",
    contactButton: "Envíame un correo",
    emailSubject: "Un proyecto para ti",
  },
};
