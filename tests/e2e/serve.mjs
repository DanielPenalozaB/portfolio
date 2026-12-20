// Serves dist/ (or DIST) like nginx does in production: directory indexes, the 404 page with a real
// 404 status, and correct content types. Used by Playwright so the tests run against the
// production build without depending on `astro preview`.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), process.env.DIST ?? "dist");
const port = Number(process.env.PORT ?? 4410);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".webm": "video/webm",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".json": "application/json",
};

function resolve(pathname) {
  const safe = normalize(decodeURIComponent(pathname)).replace(
    /^(\.\.[/\\])+/,
    "",
  );
  for (const candidate of [safe, join(safe, "index.html"), `${safe}.html`]) {
    const file = join(root, candidate);
    if (file.startsWith(root) && existsSync(file) && statSync(file).isFile())
      return file;
  }
  return null;
}

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const file = resolve(pathname);
  const status = file ? 200 : 404;
  const path = file ?? join(root, "404.html");
  res.writeHead(status, {
    "Content-Type": types[extname(path)] ?? "application/octet-stream",
  });
  createReadStream(path).pipe(res);
}).listen(port, "127.0.0.1", () => {
  console.log(`Serving ${root} on http://127.0.0.1:${port}`);
});
