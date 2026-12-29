// Minimal static server for dist/ so checks see the site the way a browser on the web does.
// shortcut: GET only, no range requests or compression; fine for local checks, not for production.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mjs": "text/javascript",
  ".webmanifest": "application/manifest+json",
  ".pdf": "application/pdf",
  ".map": "application/json",
};

export async function serveDist(dir = fileURLToPath(new URL("../../dist/", import.meta.url))) {
  dir = resolve(dir);
  if (!dir.endsWith(sep)) dir += sep; // keeps the startsWith guard below from matching a sibling like dist-old
  const server = createServer(async (req, res) => {
    try {
      let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
      if (path.endsWith("/") || path.endsWith("\\")) path += "index.html";
      const file = join(dir, path);
      if (!file.startsWith(dir)) throw new Error("outside dist");
      const body = await readFile(file); // read first so a missing file can still answer 404
      res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" }).end(body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
