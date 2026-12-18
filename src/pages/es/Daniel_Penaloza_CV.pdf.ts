// Generated at build time from src/data/experience.ts and src/data/cv.ts.
import type { APIRoute } from "astro";
import { renderCv } from "../../cv/render";

export const GET: APIRoute = async () =>
  new Response(await renderCv("es"), {
    headers: { "Content-Type": "application/pdf" },
  });
