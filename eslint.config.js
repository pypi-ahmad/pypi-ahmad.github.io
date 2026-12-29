import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "dist-*/**",
      ".astro/**",
      "public/**",
      "tests/parity/baseline/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    // Node scripts and config files run outside the browser.
    files: ["scripts/**/*.mjs", "*.config.{js,ts}"],
    languageOptions: {
      globals: {
        process: "readonly",
        console: "readonly",
        URL: "readonly",
        fetch: "readonly",
        AbortSignal: "readonly",
      },
    },
  },
  {
    // Functions passed to page.evaluate run in the browser.
    files: ["scripts/lib/extract.mjs", "scripts/screenshots.mjs"],
    languageOptions: {
      globals: { document: "readonly", localStorage: "readonly", scrollTo: "readonly", setTimeout: "readonly" },
    },
  },
);
