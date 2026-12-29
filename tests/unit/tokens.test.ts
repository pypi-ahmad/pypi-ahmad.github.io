import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mix, ratio } from "../../scripts/contrast.mjs";

// Reads the real colour tokens, so a palette edit that breaks contrast fails here.
const css = readFileSync(new URL("../../src/styles/global.css", import.meta.url), "utf8");
const token = (name: string, theme: 0 | 1) => {
  const match = css.match(new RegExp(`--${name}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`, "i"));
  if (!match?.[theme + 1]) throw new Error(`--${name} is not a light-dark() hex token`);
  return match[theme + 1] as string;
};

// The page opens in the light theme, so the browser chrome and the install splash must match its canvas.
describe("browser chrome colour", () => {
  const canvas = token("canvas", 0);
  it("theme-color meta and manifest colours equal the light canvas token", () => {
    const layout = readFileSync(new URL("../../src/layouts/BaseLayout.astro", import.meta.url), "utf8");
    const manifest = JSON.parse(readFileSync(new URL("../../public/manifest.json", import.meta.url), "utf8"));
    expect(layout).toContain(`<meta name="theme-color" content="${canvas}" />`);
    expect(manifest.theme_color).toBe(canvas);
    expect(manifest.background_color).toBe(canvas);
  });
});

describe.each([
  [0, "light"],
  [1, "dark"],
] as const)("%s contrast (WCAG 2.2 AA)", (theme, label) => {
  const surfaces = ["canvas", "card"];
  it.each(["ink", "body", "muted", "accent-text"])(
    `${label}: text token %s is at least 4.5:1 on canvas and card`,
    (name) => {
      for (const surface of surfaces)
        expect(ratio(token(name, theme), token(surface, theme))).toBeGreaterThanOrEqual(4.5);
    },
  );
  // The accent tints are color-mix() of the accent over a surface; mirror the mix percentages in global.css.
  it.each(["ink", "body", "accent-text"])(
    `${label}: text token %s is at least 4.5:1 on the tinted closing card and hero wash`,
    (name) => {
      const tints = [
        mix(token("card", theme), token("accent-fill", theme), theme ? 0.04 : 0.08),
        mix(token("canvas", theme), token("accent-fill", theme), theme ? 0.07 : 0.09),
      ];
      for (const tint of tints) expect(ratio(token(name, theme), tint)).toBeGreaterThanOrEqual(4.5);
    },
  );
  it(`${label}: control borders are at least 3:1 on canvas and card`, () => {
    for (const surface of surfaces)
      expect(ratio(token("control-border", theme), token(surface, theme))).toBeGreaterThanOrEqual(3);
  });
  it.each(["proof-fg", "proof-muted", "proof-accent"])(
    `${label}: proof panel text token %s is at least 4.5:1 on the panel`,
    (name) => {
      expect(ratio(token(name, theme), token("proof-bg", theme))).toBeGreaterThanOrEqual(4.5);
    },
  );
  it.each(["accent-fill", "accent-fill-hover"])(`${label}: button label is at least 4.5:1 on %s`, (fill) => {
    expect(ratio(token("on-accent", theme), token(fill, theme))).toBeGreaterThanOrEqual(4.5);
  });
});
