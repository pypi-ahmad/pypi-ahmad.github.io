---
version: alpha
name: Claude-design-analysis
description: Colours, radii, spacing and surfaces follow getdesign.md/claude/design-md (warm cream canvas, one coral accent, warm-dark surfaces, hairline borders). Typography is taken from the GitHub design instead: Mona Sans and Mona Sans Mono.

colors:
  primary: "#cc785c"
  primary-active: "#a9583e"
  primary-disabled: "#e6dfd8"
  ink: "#141413"
  body: "#3d3d3a"
  body-strong: "#252523"
  muted: "#6c6a64"
  muted-soft: "#8e8b82"
  hairline: "#e6dfd8"
  hairline-soft: "#ebe6df"
  canvas: "#faf9f5"
  surface-soft: "#f5f0e8"
  surface-card: "#efe9de"
  surface-cream-strong: "#e8e0d2"
  surface-dark: "#181715"
  surface-dark-elevated: "#252320"
  surface-dark-soft: "#1f1e1b"
  on-primary: "#ffffff"
  on-dark: "#faf9f5"
  on-dark-soft: "#a09d96"
  accent-teal: "#5db8a6"
  accent-amber: "#e8a55a"
  success: "#5db872"
  warning: "#d4a017"
  error: "#c64545"

typography:
  # Typefaces come from the GitHub design (getdesign.md/github/design-md).
  # Claude's serif display face (Copernicus / Tiempos) and StyreneB / Inter are not used.
  display: { fontFamily: "Mona Sans", fontWeight: 400-500 }
  body: { fontFamily: "Mona Sans", fontSize: 16px, fontWeight: 400, lineHeight: 1.55 }
  button: { fontFamily: "Mona Sans", fontSize: 14px, fontWeight: 500 }
  label-mono: { fontFamily: "Mona Sans Mono", fontSize: 14px, fontWeight: 400 }
  code: { fontFamily: "Mona Sans Mono", fontSize: 14px, fontWeight: 400, lineHeight: 1.6 }

rounded: { xs: 4px, sm: 6px, md: 8px, lg: 12px, xl: 16px, pill: 9999px, full: 9999px }
spacing: { xxs: 4px, xs: 8px, sm: 12px, md: 16px, lg: 24px, xl: 32px, xxl: 48px, section: 96px }
---

## Summary

- Canvas is tinted cream (`canvas`), never pure white or cool gray. Text is warm `ink`; running text is `body`; secondary is `muted`.
- Coral (`primary`) is the only accent: primary CTAs and full-bleed callouts. Press state darkens to `primary-active`. No cool blue or cyan accents.
- Three surface modes alternate: cream canvas, `surface-card` cream cards, and warm-dark `surface-dark` product and footer surfaces. No fourth surface tone.
- Radius: 8px buttons and inputs, 12px content cards, 16px hero containers, pill for badges.
- Elevation is colour-block first. Shadows are rare (`0 1px 3px rgba(20,20,19,0.08)` at most). Borders are 1px `hairline`.
- Inputs: canvas fill, 1px `hairline`; focus border `primary` with a 3px coral ring at 15% alpha.
- Spacing: 4px base, 96px between major bands, 32px card padding.

## Typography (from the GitHub design)

- **Mona Sans** for display and body. Headings stay at weights 400-500 and never above 600; emphasis comes from size, not boldness. Letter-spacing 0.
- **Mona Sans Mono** for code, counters, labels and statistics.
- Both are bundled as variable woff2 files in `src/assests/fonts/` (SIL OFL 1.1, from https://github.com/github/mona-sans) and declared with `@font-face` in `src/index.css`.

## Implementation notes

Contrast-driven deviations from the Claude values: filled buttons use pressed coral `#A9583E` (brand coral fails 4.5:1 with white text); light-mode accent text `#8E4A34`; light-mode secondary text `#615F59`; dark-mode accent text `#E0937A`.

Upstream documents: https://getdesign.md/claude/design-md and https://getdesign.md/github/design-md
