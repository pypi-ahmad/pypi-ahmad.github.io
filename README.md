# Portfolio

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

Fonts: Mona Sans and Mona Sans Mono by GitHub, SIL Open Font License 1.1 (`public/fonts/OFL.txt`).
