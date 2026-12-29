---
name: Portfolio
description: Warm-paper portfolio for a production AI engineer: proof beside its limits, one terracotta accent, Mona Sans.
colors:
  canvas: "#faf9f5"
  surface-card: "#efe9de"
  ink: "#141413"
  body: "#3d3d3a"
  muted: "#635f59"
  hairline: "#e6dfd8"
  control-border: "#85827a"
  terracotta-fill: "#a9644c"
  terracotta-fill-hover: "#9a5a44"
  on-accent: "#ffffff"
  terracotta-text: "#8f5340"
  proof-surface: "#141413"
  proof-text: "#faf9f5"
  proof-muted: "#b9b8b5"
  proof-numeral: "#e69a80"
  proof-rule: "#3d3d3a"
  dark-control-border: "#7a766e"
  dark-terracotta-fill: "#cc785c"
  dark-terracotta-fill-hover: "#d98a6e"
typography:
  display:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1rem + 6vw, 4.5rem)"
    fontWeight: 450
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.5rem)"
    fontWeight: 450
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  statement:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.2rem + 3.2vw, 3.5rem)"
    fontWeight: 450
    lineHeight: 1.12
  subhead:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.1rem + 0.8vw, 1.75rem)"
    fontWeight: 450
    lineHeight: 1.15
  figure:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.5rem + 2vw, 2.75rem)"
    fontWeight: 450
    lineHeight: 1.05
  numeral:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.3rem + 3.4vw, 4rem)"
    fontWeight: 400
    lineHeight: 1
  lead:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.5vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.6
  title:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 450
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  button:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
  label:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.4
  data:
    fontFamily: "Mona Sans Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
  reading:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
  fallback-sans:
    fontFamily: "Mona Sans Fallback, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  fallback-data:
    fontFamily: "Mona Sans Mono Fallback, Courier New, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  xl: "1.25rem"
  pill: "999px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "6": "1.5rem"
  "8": "2rem"
  "12": "3rem"
components:
  button-primary:
    backgroundColor: "{colors.terracotta-fill}"
    textColor: "{colors.on-accent}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 1.5rem"
    height: "2.75rem"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 1.5rem"
    height: "2.75rem"
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.body}"
    rounded: "{rounded.md}"
    padding: "1.5rem"
  proof-panel:
    backgroundColor: "{colors.proof-surface}"
    textColor: "{colors.proof-text}"
    rounded: "{rounded.xl}"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    size: "2.75rem"
---

# Design System: Portfolio

## Overview

**Creative North Star: "The Evidence Folder"**

A well-organised folder of real work: warm paper, one terracotta accent, nothing that does not carry meaning. Every claim sits next to the limit that qualifies it, and the page reads the same with or without JavaScript.

The system is calm on purpose. Hierarchy comes from type size, weight and spacing, not from colour or ornament. The one authored flourish is the Home proof panel, where the four measured results sit on an inverted surface because they are the strongest content on the site. Line drawings (see Art) add visual interest without carrying any claim.

Source of truth for tokens is `src/styles/global.css` (CSS custom properties, `light-dark()`); this file explains them. The direction (warm paper, a single terracotta accent, Mona Sans) was informed by third-party design analyses from getdesign.md for the Claude and GitHub design systems; the tokens below were derived and contrast-checked for this site, not copied.

**Key Characteristics:**

- Warm paper canvas, hairline structure, one terracotta accent
- Mona Sans for text and labels, Mona Sans Mono for dates, code and counts
- Proof panel: results touching their limits, the only inverted surface
- Flat with tonal layering; shadow only on popovers
- Light and dark share one set of semantic tokens through light-dark()
- 44px minimum targets and WCAG 2.2 AA contrast, enforced by tests

## Colors

The palette is warm neutrals with one terracotta accent. Frontmatter holds the light values; the table below gives light and dark and is the contract the contrast tests read from `src/styles/global.css`.

| Token                           | Light                | Dark                | Use                                               |
| ------------------------------- | -------------------- | ------------------- | ------------------------------------------------- |
| `--canvas`                      | #faf9f5              | #181715             | page background                                   |
| `--card`                        | #efe9de              | #252320             | cards, notes                                      |
| `--ink`                         | #141413              | #faf9f5             | headings                                          |
| `--body`                        | #3d3d3a              | #d9d6ce             | body copy                                         |
| `--muted`                       | #635f59              | #a09d96             | secondary text (>= 4.5:1)                         |
| `--hairline`                    | #e6dfd8              | #33302b             | decorative dividers only                          |
| `--control-border`              | #85827a              | #7a766e             | borders of interactive controls (>= 3:1)          |
| `--accent-fill` / `--on-accent` | #a9644c / #fff       | #cc785c / #181715   | primary buttons                                   |
| `--accent-text`                 | #8f5340              | #cc785c             | links, focus ring                                 |
| `--accent-fill-hover`           | #9a5a44              | #d98a6e             | primary button hover fill (>= 4.5:1)              |
| `--accent-wash`                 | 9% accent on canvas  | 7% accent on canvas | faint wash behind page heroes (>= 4.5:1 for text) |
| `--accent-card`                 | 8% accent on card    | 4% accent on card   | the closing call-to-action card (>= 4.5:1)        |
| `--accent-rail`                 | 45% accent on canvas | same mix            | rails of flows, timelines and the degrees list    |
| `--proof-bg`                    | #141413              | #efe9de             | Home proof panel surface                          |
| `--proof-fg` / `--proof-muted`  | #faf9f5 / #b9b8b5    | #141413 / #55524c   | proof panel text (>= 4.5:1 on the panel)          |
| `--proof-accent`                | #e69a80              | #8f5340             | proof numerals (>= 4.5:1 on the panel)            |
| `--proof-rule`                  | #3d3d3a              | #cfc7b8             | dividers inside the proof panel                   |

`tests/unit/tokens.test.ts` fails if any of these pairs drops below WCAG AA.

Browser surfaces use the same palette: form controls take `--accent-fill`, the text caret `--accent-text`, and scrollbars `--control-border` on a transparent track. The `theme-color` meta tag and the manifest colours equal the light canvas (the page opens in light); the theme toggle sets the meta tag from the rendered canvas, and the same test file checks the static values against the token.

### Named Rules

**The One Accent Rule.** Terracotta is the only accent. It marks actions, links and the focus ring; it never fills large areas except the proof numerals on the proof panel. Tints of it, mixed into the surface they sit on, carry the rest of the color: the hero wash, the closing card, the rails of flows and timelines, and the language bar on the GitHub page. Result figures on cards and the GitHub tiles are set in `--accent-text`.

**The Hairline Rule.** Hairlines are decoration. A border that makes a control findable must use the control-border token, which holds 3:1 against canvas and card.

**The Limit Beside the Number Rule.** A result is never shown without the scope it was measured under, in the same block.

## Typography

Mona Sans (variable) for text and labels, Mona Sans Mono for dates, code and counts. There are no eyebrow or kicker labels above page or section headings (see `docs/design-log.md`). Headings weight 450, balanced wrapping. Every card and row label (category, employer, issuer, exam code, kind) is one role: sentence case, Mona Sans 500, muted. Dates stay in mono at body size, as data. Emphasis has one weight, 600, and metric figures use tabular numerals. Every size comes from the ramp below. Headings under 20px do not take negative tracking. In dark mode running text gets 0.01em of tracking and weight 420, because light text on a dark surface reads thinner. A resized Arial stands in for Mona Sans until the web font loads, so the swap does not move text, exposed as `--text-*` tokens in `src/styles/global.css`; components never write a literal font size. Display tracking never goes below -0.04em.

**Loading:** the fonts are not preloaded. On a slow phone connection the preload delayed first paint by about 0.6 s (Home largest paint 3.7 s to 1.8 s), so the text paints at once in a resized Arial (`Mona Sans Fallback`, 104.4%) or Courier New (`Mona Sans Mono Fallback`, 103%), sized to Mona Sans widths and line boxes, and swaps with no measurable layout shift.

### Hierarchy

- **Display** (450, clamp 2.5rem to 5rem, 1.06, -0.03em, `--text-display`): every page h1. The Home headline sets at 2.25rem below 40rem and fills the width, so it takes four lines on a phone, not five. At 80px the headline is the loudest thing on every page; the lead and everything below stay quiet so it carries the page.
- **Statement** (450, clamp 2rem to 3.5rem, `--text-statement`): the closing panel line.
- **Headline** (450, clamp 1.75rem to 2.5rem, 1.12, `--text-headline`): section headings (h2).
- **Figure and numeral** (clamp 2rem to 2.75rem, and clamp 2.25rem to 4rem, `--text-figure`, `--text-numeral`): metric values and proof numerals.
- **Subhead** (450, clamp 1.25rem to 1.75rem, 1.15, `--text-subhead`): row names and case-study headings.
- **Lead** (400, clamp 1.125rem to 1.25rem, 1.5, `--text-lead`): the paragraph under a page h1 and the closing text.
- **Title** (450, 1.25rem, 1.25, `--text-title`): card names (h3).
- **Body** (400, 1rem, 1.6, 66ch measure, `--text-body`): all running text.
- **Small** (0.9375rem, `--text-small`): buttons, card copy, notes and captions. Nothing on the site is smaller than this except mono data (see Label).
- **Label** (Mona Sans 500, 0.9375rem, 1.4, muted, sentence case, `--text-small`): the one role for every card and row label. One rule in `global.css` sets it, so no container can resize it. `--text-label` (0.8125rem, mono) is only for data: timeline and period dates, credential counts, chart annotations.
- **Reading** (1.125rem, 1.65, `--text-reading`): the body of a Writing note, in a 40rem column (about 60 characters a line). Nowhere else.

## Layout

One centred column of `min(100% - 2.5rem, 72rem)`, sections with `clamp(3.5rem, 8vw, 6rem)` of vertical padding and a hairline between them. Spacing steps: 0.25, 0.5, 0.75, 1, 1.5, 2 and 3rem (`--space-1` to `--space-4`, `--space-6`, `--space-8`, `--space-12`; there is no `--space-5`). The header switches from the phone popover to the inline desktop bar at 60rem. The body is a grid (header, main, footer) so the footer sits at the bottom of short pages. Card grids that can leave a card alone on the last row use the balanced grid: two columns from 40rem, then from 72rem the column count follows the number of cards (2 or 4 cards in two columns, 5 cards as 3 over 2 spanning the full width, multiples of 3 in three). A list of 7 or 8 cards needs a new case in `global.css`. A note that belongs to a grid spans the grid's full width.

## Elevation & Depth

Flat with tonal layering: cards are one tone darker than the canvas, the proof panel is the inverted surface. The only shadow is the popover shadow, `0 8px 24px rgb(0 0 0 / 0.12)` (`--shadow-pop`). The sticky header blurs what scrolls under it (12px backdrop blur on a 97% canvas tint). The phone menu sits over a scrim of ink at 28% (`::backdrop`), and a tap outside closes it. The theme toggle shows the mode it switches to: the moon in light mode, the sun in dark mode. Contact is the one outlined item in the header, on desktop and phone. The Home proof panel carries its own heading ("Team results from internal evaluations"), lists two facts per tile one per line, and ends each tile with an underlined "Read the story" line.

**The Flat Page Rule.** Surfaces separate by tone and hairline. The only shadow is the popover shadow.

## Shapes

Corners are gently rounded: 4px on focus outlines and tiny chips (`--radius-xs`), pills at 999px (`--radius-pill`), 8px on buttons, controls and small notes, 12px on cards, 16px as the large step, 1.25rem on the proof and closing panels. Borders are 1px hairlines; controls use the stronger control-border token. No side-stripe accents.

## Components

One `.wrap` column, sections separated by hairlines, `--space-*` scale for rhythm. Cards and rows use a stretched link so the whole card is clickable; their links are at least 2.75rem tall. Buttons and controls are at least 2.75rem tall.

- **Header** (`SiteHeader.astro`): from 60rem, five primary links (routes with `primary: true`) and a "More" button that opens a native popover holding the other pages; light dismiss, Escape and focus return come from the browser. Below 60rem the nav is one native popover listing all nine routes, Home first, and a primary "Contact" button sits beside the menu button (hidden on the Contact page itself). `aria-current="page"` marks the current link; when the current page lives under More, the button takes that page’s short name ("Education", "Study guides") and gets `data-current`. The popover is placed with CSS anchor positioning inside `@supports`, with a fixed fallback under the header.
- **Footer** (`SiteFooter.astro`, after `<main>` in `BaseLayout`): name, role line, Email / GitHub / LinkedIn links read from `src/content/contact.json`, a second row (`nav` labelled "Site pages") listing every route in `src/routes.ts` in the header's order, because three pages sit behind "More" in the header, and a last row with the copyright year and a back-to-top link to `#top` (the body id). Hidden back-to-top in print.
- **Page index** (`PageIndex.astro`, `.jump-list` in `global.css`): an "On this page" bar of outlined chips under the hero on the two longest reference pages, Education and Skills. The bar is pinned under the header while the page scrolls and the chip of the section being read is filled with ink (`aria-current="location"`, set by `src/scripts/jump-spy.ts`); on phones the chips scroll sideways and the label is visually hidden. Each chip is a section `id` and its label is that section's own heading. The Projects toolbar uses the same chips, with the same current-section fill, and is pinned from 64rem up.
- **Proof panel** (`.proof-panel`, Home): the four results as one inverted surface, each number touching its limit, the scope note as the panel's footer. No side stripes. Print falls back to ink on paper. Skills uses a different `.proof` class; do not reuse the name.
- **Index rows** (`.index` > `.row`): category, name and summary, link; used for selected projects.
- **Aligned cards** (`.grid-aligned > .card`): five children per card, rows aligned across cards with subgrid; `.contribution` is the set-apart "My contribution" inset.
- **Hero** (`.hero-home`): statement headline, then the lead beside two stacked actions (contact, professional work) from 64rem. The hero uses the proof strip's four columns, so the actions start on its fourth divider and end at the container edge. Under the lead sits a one-line availability statement. Professional cards carry role and period under the company; project rows carry their stack. Other pages keep the plain `.hero`.
- **Closing panel** (`.closing`): words left, one action right.
- Home order: hero, proof panel, professional work (`#professional-work`), personal projects, How I work (a short method statement with a link to Skills), closing.

**Buttons.** Primary is a terracotta fill with the on-accent label; secondary is transparent with a control-border outline. Both are 2.75rem tall with 0.5rem by 1.5rem padding and an 8px radius. Hover brightens the primary and tints the secondary with the card tone; focus is a 3px terracotta outline with 3px offset.

**Cards.** Card tone, 1px hairline, 12px radius, 1.5rem padding, one stretched link so the whole card is the target.

**Icon buttons.** 2.75rem square, control-border outline, ink icon.

**Contact channel icons.** On devices with a pointer, brand icons sit in grey at 75% opacity and show their real colours on hover and keyboard focus, so seven brand colours never compete with the single accent. On touch screens they always show real colours.

## Do's and Don'ts

### Do:

- Do use the CSS variables in global.css; add a token and a contrast test before adding a colour.
- Do keep every interactive target at least `var(--tap)` (2.75rem) tall.
- Do state card and row categories in sentence case in content. Labels are shown as typed.
- Do keep content readable and navigable without JavaScript.

- **Resilience:** `main` and the footer set `overflow-wrap: anywhere`, so a long token wraps inside its box. States that a fill carries (the primary button, the current index chip, a chosen game) get system colours under `forced-colors: active`, and the proof panel gets an edge. The GitHub page keeps working when the data fails: the bundled snapshot shows first, a failed refresh falls back to it, and when nothing loads the page offers Retry and a profile link.

- Do reuse the shared classes before writing a scoped rule: `.action-link` (a small, medium-weight link with a full-size target) and `.bullets` (a bulleted list at the page measure). Motion timings come from `--duration-base` (0.2 s), `--duration-exit` (0.1 s) and `--ease-out-expo`.

### Don't:

- Don't hard-code hex values, font stacks or one-off pixel sizes outside the token block.
- Don't use side-stripe borders (a coloured border-left or border-right wider than 1px) as an accent.
- Don't use gradient text, photographs, screenshots, carousels or looping motion. The one exception to "no decorative imagery" is the Art system below (owner request, 2026-12-29).
- Don't put an eyebrow or kicker label above a page or section heading. Delete the label rather than restyle it.
- Don't add a second accent colour or a third typeface.
- Don't reuse the class name .proof; Skills owns it (Home uses .proof-panel).

## Art

Added on the owner's request for more visual art, and kept additive: no existing text or layout moved. Every drawing is decoration. It is inline SVG, `aria-hidden`, never carries information that the text does not, and never sits on top of text (an e2e test measures this at 1200, 1440 and 1920 px).

- **Home hero:** `DocumentFlow`, a page with three fields found on it and the rows they become, placed in the gap right of the headline (`src/components/art/DocumentFlow.astro`).
- **Page heroes:** `GenArt`, a generated flow-field or node network, drawn at build time from a fixed seed so every page is different and every build is identical. Shown at 75rem and wider only.
- **Section strips:** `ArtBreak` (pipeline, agent loop, evaluation bars), shown from 48rem up, between two sections, so the drawing is never scaled below 1:1. Strip labels are SVG text set at `--text-small` (15px at 1:1); they are decoration and are read by no one.
- **Colour:** neutrals plus the single terracotta accent, through the existing tokens. No new colour. Hidden in print.
- **Why this overrides the earlier "no decorative imagery":** the owner asked for it, the audience is judging craft, and the drawings are quiet, drawn from the site's own subject (documents, pipelines, agents, evaluation) and cost no JavaScript.

### Spot illustrations

`Illustration.astro` draws one small SVG per piece of work (19 named drawings, set by an `art` field in the content): a line drawing in the site palette, a soft filled shape, or an isometric technical drawing, mixed. They sit beside a Projects case study (top right from 48rem), an About area (small column), an Experience project (beside its title and summary from 48rem; a role with no projects gets one beside its bullets) and in each Writing note's header. Each is `aria-hidden`, drawn once with the scroll-driven stroke animation, hidden in print and shown still under reduced motion. The accent colour marks the one thing the drawing is about. They are decoration, so the page reads the same without them.

### Stage flows

`StageFlow.astro` draws a "how it works" sequence as real text in an ordered list: numbered cards joined by short connectors in a row from 48rem up, a column on phones. A gate stage (a check or approval) has an accent border, and an optional caption names the loop back. Unlike the decorative art it carries meaning, so it is plain readable text, not SVG. Used on Writing notes, Projects case studies, Experience project stories and the About timeline.

## Motion

Content is visible by default. Entrance effects are progressive enhancement and disabled under `prefers-reduced-motion` and in print. Home's one authored moment is the proof panel's four results settling in (a translate only, 1rem, never a fade) (CSS scroll-driven, `@supports`-gated).

Supporting motion explains state and keeps continuity; none of it decorates. All of it sits behind `prefers-reduced-motion: no-preference`, so reduced motion gets the same states with no movement.

- **Page to page:** cross-document view transitions crossfade the content in 200 ms while the header stays in place (`view-transition-name: site-header`). The theme toggle wipes the new colours in from the top over 300 ms, linear (one layer visible at any pixel: dark mode tracks slightly wider, so a crossfade would draw every line twice) with element transitions off while it plays. The hero entrance fade runs only where view transitions are unavailable.
- **Controls:** 150 ms colour change on hover; 1px sink while pressed (`.btn`, `.icon-button`, `.jump-list a`).
- **Menus:** the More menu and the phone menu fade and drop 6px in 200 ms, and leave in 100 ms. Ease-out is `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Disclosures:** the chevron turns and the content fades in over 200 ms. The height is not animated: case studies are 2,000px tall.
- **Art:** hero drawings and section strips draw themselves in once (0.9 s, ease-out-expo, staggered by `--d`), then stay still. Strips draw as they scroll into view where scroll-driven animation exists.
- **Charts (GitHub page):** the language bar and the heat map reveal from the left, and the monthly comparison bars grow from the left edge, once, over about 200px of scroll as each enters the viewport (`animation-range: cover 0% cover 25%`, because the charts are too thin for an `entry` range). A keyframe that goes to `clip-path` must name its end state: animating to the implicit `none` flips halfway instead of interpolating.
- **Tabs (GitHub page):** choosing a tab fades the new panel in and lifts it 8px over 250 ms. `GitHubApp` sets `data-gh-switch` on `<html>` for 700 ms after a change, so loading and re-renders inside a tab never replay it.
- **Arrival:** a jump chip, flow link or address fragment that lands on a heading starts that heading in the accent text color and settles to ink over 1.6 s; a case study card also starts in the accent tint. Applies to `:target`.
- **Hover:** cards that hold a link take a 5% accent tone and the stronger border in 150 ms; link underlines go from half to full strength in 150 ms.
- **Scroll timelines:** write `animation-timeline: var(--view)` (token `--view: view()` in `global.css`), never `view()` inline. With `view()` inline next to a plain `animation` shorthand the CSS minifier folds the timeline into the shorthand, Chrome rejects that, and the animation silently never runs. This was the case for the Home proof panel, the `.reveal` rise, timelines and stage flows until 2026-12-29.
- No bounce, no loops, no animation of layout properties.

Delight is kept to one useful moment: on Contact, a "Copy address" button beside the email address (shown only when JavaScript runs) copies the address, turns into "Copied" for 2.5 s and announces the result to screen readers. Nothing else on the site celebrates, because the audience is deciding whether to hire.

## Copy and baselines

Approved page text lives in `tests/parity/baseline`. Every deliberate design or copy change is recorded in `docs/design-log.md`; the baselines change only together with an entry there.
