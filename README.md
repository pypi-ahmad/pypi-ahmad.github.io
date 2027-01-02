# Portfolio

[![CI](https://github.com/pypi-ahmad/pypi-ahmad.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/pypi-ahmad/pypi-ahmad.github.io/actions/workflows/ci.yml)

![The portfolio home page](docs/img/home.png)

Astro 7 static site for https://pypi-ahmad.github.io. Plain HTML and CSS; the only JavaScript is a small inline theme script and the lazily loaded GitHub dashboard island.

```
npm ci
npm run dev        # http://localhost:4321
npm run check      # typecheck, lint, format, unit tests, build, dist check, parity
npm run test:e2e   # accessibility and layout tests against the built site
# parallel build: E2E_DIST=dist-name E2E_PORT=4180 npx playwright test (preview of that outDir on that port)
```

- `src/pages` routes, `src/content` page copy (JSON + zod schemas), `src/styles/global.css` design tokens and layout.
- `tests/parity/baseline` is the approved text of each page; the build must match it word for word, so a deliberate copy change updates the baseline and `docs/design-log.md` together.
- `public/data/github.json` is the bundled fallback for the GitHub dashboard (the page loads the latest export at runtime). Refresh it with `npm run update:snapshot`, then run `npm test` and `npm run check:parity`.
- `scripts/` holds the parity, dist and baseline tools. See `CLAUDE.md` for the rules this repo follows.

## What the checks guarantee

CI typechecks, lints, runs unit tests, builds, and checks that content pages ship no script files. The end-to-end tests run axe accessibility checks (WCAG 2.2 AA, light and dark), overflow and console checks, and the theme, header, footer and skip-link behavior. The parity check fails if any page's text differs from its approved baseline.

## License

The code is MIT licensed (see `LICENSE`). The site's text, photos, certificates and personal details are not covered by that license; all rights are reserved. Fonts: Mona Sans and Mona Sans Mono by GitHub, SIL Open Font License 1.1 (`public/fonts/OFL.txt`).
