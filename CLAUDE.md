# Portfolio — project instructions

Static Astro 7 site for Ahmad Mujtaba's portfolio, served at https://pypi-ahmad.github.io (GitHub Pages, trailing-slash URLs).

## Commands

- `npm run dev` / `npm run build` / `npm run preview`
- `npm run check` runs everything CI runs except e2e: typecheck, lint, format check, unit tests, build, dist check, parity.
- `npm run test:e2e` needs a build first; it runs axe (WCAG 2.2 AA, light and dark), overflow and console checks, theme, header (five links plus More, phone menu), footer and skip-link tests. For a parallel build use `E2E_DIST=dist-name E2E_PORT=4180 npx playwright test`.
- `npm run check:parity` compares each built page with `tests/parity/baseline/*.json`. Refresh a baseline only when the copy is meant to change, from the approved build: `DIST=dist node scripts/capture-baseline.mjs <route>`, after reading the diff and confirming every change is an intended one.

## Rules

- **The owner's details are the contract.** Names, roles, employers, dates, numbers and links must not change. Wording and layout belong to this site and may change on purpose.
- **Approved page text lives in `tests/parity/baseline`.** Page text lives in `src/content/*.json`, validated by `src/content/schemas/*.ts`; the parity check fails on any difference, so a deliberate copy change updates the baseline and adds a log entry in the same change.
- **Design system:** follow `DESIGN.md`. Use the CSS variables in `src/styles/global.css`; never hard-code hex colours, font stacks or one-off pixel values. Light and dark must both pass contrast (`tests/unit/tokens.test.ts`).
- **Browser support:** Baseline Widely Available features need no fallback. Newer features only as progressive enhancement inside `@supports`, with the page fully usable without them.
- **JavaScript budget:** content pages ship no script files. Only `/github/` may load islands, hydrated lazily. The theme script is inline and tiny. `npm run check:dist` enforces this.
- **Content must work without JavaScript** (the theme toggle is hidden until JS runs).
- **Routes:** add pages to `src/routes.ts` (header, footer and sitemap read it; `primary: true` puts a page in the desktop header bar, the rest go under More), keep trailing slashes, keep `#anchors` that other pages link to (Home keeps `#professional-work`).
- **Footer links** take their hrefs from `src/content/contact.json` (channels named Email, GitHub, LinkedIn); do not retype them.
- Pin exact dependency versions. Fonts (Mona Sans) are SIL OFL; keep `public/fonts/OFL.txt`.

## Design and copy log

- Record every intentional design or copy change in `docs/design-log.md` in the same change, and update the matching baseline in `tests/parity/baseline`.
