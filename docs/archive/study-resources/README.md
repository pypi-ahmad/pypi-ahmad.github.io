# Archived page: Claude exam study materials

**Status:** removed from the site on 2026-12-29 at the owner's request. Kept here so the page can come back or be reused. It is not built, linked or published, and nothing in `src/` refers to it.

## What it was

A page at `/study-resources/` (nav label "Claude exam study materials", short label "Study materials", shown under "More" in the header and in the footer). It described the owner's practice tests and study guides for four Claude certification exams (20 practice tests, 1,180 questions, 611 guide pages), sold on Udemy and Topmate, with an exam-by-exam list, a format comparison, an author note linking to /education/, and a disclosures section (AI-assisted questions, practice pass mark, not affiliated with Anthropic).

## Files in this folder

| File                   | What it is                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| `page-text.md`         | The page text in readable form, including every exam, number and link.                                    |
| `study-resources.json` | The page's content file, as it was in `src/content/study-resources.json`.                                 |
| `schema.ts.txt`        | The content schema (`src/content/schemas/study-resources.ts`). Renamed `.txt` so tools do not compile it. |
| `page.astro.txt`       | The page template (`src/pages/study-resources/index.astro`). Renamed `.txt` for the same reason.          |
| `parity-baseline.json` | The text-parity baseline that was in `tests/parity/baseline/`.                                            |
| `copy-changes.md`      | The page's copy-change record that was in `docs/copy-changes/`.                                           |

## How to bring it back

1. Copy `study-resources.json` to `src/content/study-resources.json`, `schema.ts.txt` to `src/content/schemas/study-resources.ts`, and `page.astro.txt` to `src/pages/study-resources/index.astro`.
2. In `src/content.config.ts`, restore `import { schema as studyResources } from "./content/schemas/study-resources";` and `studyResources: route("study-resources", studyResources),`.
3. In `src/routes.ts`, add `{ path: "/study-resources/", label: "Claude exam study materials", short: "Study materials", primary: false }` after the Education entry.
4. In `tests/unit/routes.test.ts`, change "two secondary pages" back to three and add "Claude exam study materials" to the list.
5. Add `study-resources` back to the `check:parity` script in `package.json` and `"/study-resources/"` to the routes in `scripts/capture-baseline.mjs`; copy `parity-baseline.json` to `tests/parity/baseline/study-resources.json`.
6. Run `npm run build`, recapture the baseline, then `npm run check` and the end-to-end tests. Check the numbers (tests, questions, pages) and the Udemy and Topmate links first: they were correct on 2026-12-29 and may have changed.

The removal is logged in `docs/design-log.md` (entry "Claude exam study materials page removed").
