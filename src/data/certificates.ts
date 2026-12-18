import type { ImageMetadata } from "astro";
import anthropicAiFluency from "../assets/images/certificates/anthropic-ai-fluency.png";
import efset from "../assets/images/certificates/efset.png";
import mongodb from "../assets/images/certificates/mongodb.png";

export interface Certificate {
  /** Short name for the card. */
  name: string;
  /** Full title, used in the CV and as the image's alt text. Defaults to `name`. */
  fullName?: string;
  issuer: string;
  image: ImageMetadata;
  url?: string;
}

export const CERTIFICATES: Certificate[] = [
  {
    name: "AI Fluency",
    fullName: "AI Fluency: Framework & Foundations",
    issuer: "Anthropic",
    image: anthropicAiFluency,
    url: "https://verify.skilljar.com/c/gmc5d9dngfkc",
  },
  {
    name: "English C1",
    issuer: "EF SET",
    image: efset,
    url: "https://cert.efset.org/gjyrKd",
  },
  {
    name: "SI Associate",
    issuer: "MongoDB",
    image: mongodb,
    url: "https://learn.mongodb.com/c/1bre7nQIQQet6ifi6AFilw",
  },
];
