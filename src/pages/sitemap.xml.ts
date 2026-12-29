import type { APIRoute } from "astro";
import { getEntry } from "astro:content";
import { routes } from "../routes";

// Kept at /sitemap.xml so the URL search engines already know stays valid.
export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL("https://pypi-ahmad.github.io");
  const posts = (await getEntry("writing", "writing"))?.data.posts ?? [];
  const paths = [...routes.map((route) => route.path), ...posts.map((post) => `/writing/${post.slug}/`)];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, base).href}</loc></url>`).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
