# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: recruiters and hiring managers screening candidates for production AI roles. They arrive from a résumé, LinkedIn or a referral, scan quickly, and decide whether to read further or make contact.

Also served, after the primary audience: engineering leads and peers judging technical depth through the case studies and architecture diagrams, and prospective clients considering focused consulting work. Confirmed by the owner 2026-12-28: when needs conflict, recruiters win.

## Product Purpose

The personal portfolio of Ahmad Mujtaba, a Production AI Engineer in Gurugram, India, focused on production AI for healthcare and document processing. It lets a visitor judge in about a minute what he built, with what measurable result, what his own contribution was, and how to reach him. Success is a visitor who contacts him or opens a case study.

## Positioning

Three claims, one page (confirmed 2026-12-28). The headline says the field and the domain: agentic and generative AI in production, including healthcare and document AI. The intro says the working style: Ahmad builds, ships and evaluates. The proof panel keeps the evidence honest: claims sit next to their limits: every headline number states where it was measured and what part was his. Few portfolios do that. Roles at Deloitte and Cognizant are shown as production work with the contribution separated from the team result.

## Operating Context

Static site on GitHub Pages at https://pypi-ahmad.github.io. Visitors read on phones and laptops, often briefly. The site is also checked by screening tools or printed now and then, so content must work without JavaScript and in print.

## Capabilities and Constraints

- Ten routes: Home, Experience, Projects, Skills, FDE, Education and certifications, GitHub (live activity dashboard and a small arcade), Contact, About (profile, areas of work, career timeline), Writing (an index and eleven short notes under `/writing/<slug>/`). 57 generated architecture-diagram pages live under `/diagrams/`.
- The owner's details (names, roles, employers, dates, results, links) stay exactly as the owner gave them. Wording and layout are this site's own; every deliberate change is logged in `docs/design-log.md`.
- URLs stay the same, with trailing slashes. `/home/` and `/splash/` redirect to `/`.
- Job title everywhere: **Production AI Engineer** (confirmed 2026-12-28).
- Availability (confirmed 2026-12-28): open to full-time production AI roles, remote-first preferred with any location considered, and to focused consulting projects.
- No analytics: Google Analytics (GA4) is dropped from the new site (confirmed 2026-12-28).
- The GitHub dashboard reads the owner's public stats export at runtime and falls back to a bundled snapshot in `public/data/github.json`, refreshed with `npm run update:snapshot`.
- Results reported on the site come from internal employer evaluations and carry that caveat.

## Brand Commitments

Name "Ahmad Mujtaba"; wordmark: the name "Ahmad Mujtaba" in the header, set in the text face; first-person voice; Mona Sans and Mona Sans Mono (SIL OFL) as the typefaces.

## Evidence on Hand

Real case studies for Prior-authorization document processing, Computer-use and multi-agent reasoning, and Warranty classification and NLP processing; four featured side projects; 30 project entries (4 selected, 17 more case studies, 9 recent); 22 certificate PDFs under `public/certifications/` (5 professional certifications, 4 Google Cloud skill badges, 13 course completions); architecture diagrams under `public/diagrams/`. No testimonials, press or client logos exist: do not invent any.

## Product Principles

- Proof before decoration: results sit next to the limits that qualify them.
- A visitor can read and navigate everything without JavaScript.
- Fast and accessible on a mid-range phone is a requirement, not a polish step.
- Say less, show the work: link to the case study instead of expanding claims.

## Accessibility & Inclusion

WCAG 2.2 AA minimum: text contrast 4.5:1, control borders 3:1, 44px touch targets, visible focus, reduced-motion respected, light and dark both usable.
