# Design brief: whole site (confirmed)

Status: CONFIRMED by the owner on 2026-12-28 ("Yes to all": the whole brief and all six copy proposals in section 8). Build from it.

## 1. Job and audience

- Primary visitor: a recruiter or hiring manager, arriving from a résumé or LinkedIn on a phone or laptop, with about a minute. Secondary: engineering leads judging depth, then prospective clients. When needs conflict, recruiters win (PRODUCT.md).
- Visitor mode: Experience (portfolio) with a Persuade core on Home and Contact; Operate on the GitHub dashboard; Read on case studies.
- Job of the site: show what he built, the measured result with its limits, his own contribution, and how to reach him.

## 2. Outcome and proof

- Success: visitor opens a case study or contacts him. Failure: leaves without having seen a result number.
- Real evidence: four measured results with scope notes, three professional case studies, four featured projects, about 30 project entries, 13 certificates with PDFs, 57 architecture diagrams, a live GitHub snapshot. No testimonials, logos or press exist: never invent any.
- Product-specific truth: every number sits next to the limit that qualifies it and the share that was his.

## 3. Selected direction

- Visual authority: the incumbent world (DESIGN.md: warm paper, one terracotta accent, Mona Sans). This is a refinement of structure, not a new visual world.
- Structural thesis: proof first, one question answered per screen, one obvious next step per page.
- Sequence on Home: hero, proof strip (the four results with limits), professional case studies, selected projects, how I work, closing contact.
- Focal moment: the proof strip on Home. On inner pages, the first heading plus its one-sentence answer.
- Implementation consequence: Home DOM order changes, so the parity baseline for Home must be re-captured from the approved result.

## 4. Scope and boundaries

- Fidelity: production. Breadth: all 9 routes plus header and footer. Interactivity: native HTML first; JS only as enhancement.
- Untouched: URLs and anchors, the 57 generated diagram pages (verbatim copies; their own phone toolbar clipping is noted, not fixed), certificates, fonts, colour tokens unless a contrast test demands otherwise.
- Anti-goals: no hero photo or illustration, no gradient text, no carousels or auto-playing motion, no new accent colours, no analytics, no popups, no fabricated social proof, no content that needs JavaScript to be read.

## 5. States and ranges

- Projects: 1 to about 50 entries; 21 collapsed case studies. Education: 13 certificates, long issuer names. All titles must survive 320px and 200% text size.
- GitHub: loading, error with retry, empty contributions, stale snapshot (show its date), JavaScript off (heading, tab names, profile link still present).
- Case-study disclosures closed by default; deep links open the target one.

## 6. Interaction and layout

- Header: nine equal links is too many. Proposal: five primary (Experience, Projects, Skills, GitHub, Contact) plus a "More" popover for FDE, Education and certifications, Exam prep. Phone: the existing popover menu keeps all nine.
- Footer (new): name, role line, email and profile links, back to top. Today the footer is empty.
- Home: hero is a statement with the lead beside the actions at desktop; the proof strip is one panel where each number touches its limit; project cards become an index of rows; "My contribution" becomes a set-apart inset with aligned rows across the three cards.
- Contact: one primary path (email address shown as text beside the button), the other channels demoted into a quiet list; no brand-coloured icon grid.
- Projects: a jump list of the 5 deep-linked entries, then the index; "Expand all" is a progressive enhancement; case-study disclosures stay native.
- GitHub: six tabs get distinct headings; one contribution total, not two; heatmap ramp monotonic in both themes with a non-colour cue; year-over-year percentages hidden when the base is too small to mean anything.
- Skills, FDE, Education, Exam prep: same page anatomy as Experience (h1, one-line answer, grouped sections), tags and chips at least 44px where interactive.
- Motion: one authored moment (proof strip settling in), CSS only, off under reduced motion; nothing hidden by default.
- Targets: every link and control at least 44px; muted text at least 4.5:1 at 14px or larger.

## 7. Constraints and open decisions

- Platform web, Astro static, GitHub Pages, trailing-slash URLs, WCAG 2.2 AA, light default (owner chose), no JS needed to read, Baseline Widely Available features only without fallback.
- Gates that must keep passing: axe zero violations, check-dist, token contrast test, no horizontal overflow at 320/390/1440.
- Open for the owner: (a) accept header grouping with a "More" menu; (b) accept the new footer; (c) adopt proof-first Home order; (d) which Impeccable-variant ideas go into the real site (proof slab, row index, subgrid cards); (e) approve each copy proposal below.

## 8. Copy proposals (nothing applied; approve each)

1. Home eyebrow "AI & Data Science Engineer · Gurugram, India": drop the title half, keep the place in the intro or footer, so the only job title is "Production AI Engineer".
2. Card categories ("DOCUMENT AI · EXTRACTION") typed in sentence case in content, uppercase by CSS only if kept.
3. Contact: show the email address as visible text next to "Email me" (it is already public in the page's mailto link).
4. Header "Education and certifications" shortened to "Education" in the nav only; the page h1 stays.
5. GitHub: remove the duplicated contribution total line; add the snapshot date near "GitHub statistics snapshot".
6. Footer lines: name, "Production AI Engineer", links; no new claims.
