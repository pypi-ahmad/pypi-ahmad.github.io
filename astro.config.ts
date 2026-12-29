import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://pypi-ahmad.github.io",
  output: "static",
  trailingSlash: "always",
  // Inline the stylesheets (about 6.5 kB gzipped on a typical page) so first paint does not wait on a CSS request.
  build: { format: "directory", inlineStylesheets: "always" },
  devToolbar: { enabled: false },
  integrations: [react()],
  // Static hosting cannot send 301s, so these become small meta-refresh pages.
  redirects: { "/home/": "/", "/splash/": "/" },
});
