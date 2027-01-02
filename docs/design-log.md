# Design and copy log

Every intentional change to the site's design or copy goes here, newest first, so every difference from the previous version of a page is a recorded decision and not an accident. Add an entry in the same change as the edit, and update the matching baseline in `tests/parity/baseline`.

Entry format: date, what changed, why, which baselines moved, who approved.

## 2027-01-02: Contact, no referral requests by email

Requested by the owner: people were emailing the address on Contact to ask for job referrals.

- **Added:** a short notice under the Contact intro, above the "Email me" button: "No referral requests by email. I don’t give job referrals by email, and I won’t reply to those messages. If you need to ask, please message me on LinkedIn." The link reads its href from the existing LinkedIn channel in `src/content/contact.json`. It is styled as a quiet callout (card background, accent rail) with existing tokens only.
- **Schema:** `contact.ts` gained a required `notice` object (`lead`, `text`, `linkLabel`).
- **Not changed:** the email address, the "Email me" button, the per-offer email links and the footer link. Hiring and consulting mail is still wanted.
- Baseline moved: `contact` (added the notice text and its LinkedIn link only).

## 2026-12-29: Fine-tuning and more offers, About and Contact aligned

Requested by the owner after launch: separate machine learning from fine-tuning, add fine-tuning properly, add more related work that could bring clients and hiring managers, and apply it site wide. Owner chose each new offer and approved the one new claim (AI pipeline review) and the per-offer email links.

- **About, "What I work on":** "Machine learning and fine-tuning" is now two areas, "Machine learning" and "Fine-tuning" (LoRA or QLoRA, supervised and preference training, base-versus-adapter comparison, from the LoRA Fine-tune Studio page). The list grew to 13 areas in the same order as Contact: Generative AI applications, Prompt optimization, Speech and voice AI, Prototype to production and AI pipeline review were added. An area no longer needs a link; Machine learning and AI pipeline review have none (the link field is optional in the schema). The intro no longer counts the areas.
- **Contact, "Ways to work with me":** now 12 offers, adding Fine-tuning language models, Prompt optimization, Text to SQL and data agents, Speech and voice AI, Prototype to production and AI pipeline review. Every offer ends with "Email me about this", which opens a message to the existing address with "Inquiry: <offer>" as the subject. The fine-tuning offer says the experience is in local experiments, matching the limit stated on the project page. Each new offer is written from projects already on the site; AI pipeline review is the only offer without a project behind it.
- **Site wide:** Home lead ("fine-tune language models") and closing (consulting examples), Skills lead, the FDE "State and recovery" card ("fine-tuning job queues"), and the descriptions for Home, About and Contact now mention fine-tuning.
- Baselines moved: `home`, `skills`, `fde`, `about`, `contact`, plus `experience` and `projects` (they share the Home closing text). Changed or added text only.

## 2026-12-29: Writing index shows that each row opens a note

Raised by the owner after the site went live: nothing on `/writing/` said the rows are links. The title was plain text until hover, and touch screens have no hover.

- **Added:** each row ends with "Read the note →" in the accent color (same pattern as "Read case study →" on Home). The whole row stays the link; the label is part of it, with the arrow hidden from screen readers. Hover underlines the label as well as the title.
- Baseline moved: `writing` (added the label text only, eleven rows).

## 2026-12-29: Optimize pass

From `/impeccable optimize`. Owner asked to fix the two P3 items left from the audit.

- **Stylesheets inlined** (`astro.config.ts`, `build.inlineStylesheets: "always"`): the page CSS ships inside each HTML file, so first paint no longer waits on a separate CSS request. Measured on a clean profile (4x CPU, 150 ms latency, 1.6 Mbit/s, median of 7, cache off): Home first paint 492 to 396 ms and largest paint 696 to 556 ms; Experience 524 to 472 and 744 to 624; Projects 512 to 468 and 608 to 536; GitHub unchanged (504 and 648 before, 500 and 660 after). Layout shift stays 0.000.
- **Strip labels:** art strip labels use `--text-small` (15px) instead of a hard-coded 13px. The strips now show from 48rem (was 40rem) so they are never drawn below 1:1, and the Experience evaluation strip's viewBox is wider (640) so its longer label is not clipped. Copy unchanged.
- **Fonts cut to Latin:** the two Mona Sans files were reduced from 121 kB to 93 kB (Basic Latin, Latin-1, general punctuation, arrows and the characters the site uses; the weight and optical-size axes and the layout features the site uses are kept). The font license reserves the name "Mona", so the files' internal family names are now "Portfolio Sans" and "Portfolio Sans Mono"; the copyright and license text stay in the files and in `public/fonts/OFL.txt`. The CSS family name stays `Mona Sans`. Checked: 4,237 text boxes across 12 pages at two widths measure the same before and after. The diagram manifest was regenerated for the two files.
- **DESIGN.md frontmatter:** the dark-mode accent and control colors and the two metric-matched fallback fonts are now declared there, so the design-system detector no longer reports them as drift.
- Not changed: the GitHub dashboard's startup (about 150 ms of work on a mid-range phone, tab switches 40 to 96 ms); removing the heatmap, the language bar or the animations each moved layout cost by under 10%, so there is no single cause to fix.
- No baselines moved.

## 2026-12-29: Audit fixes

From `/impeccable audit` (17/20). Owner chose all four fixes.

- **Card rise:** the scroll rise on `.reveal` cards and the Home proof tiles is translate only. Opacity is gone, so no card is ever partly transparent while it rests near the fold; axe had flagged the text on /education/ and /skills/ while it was mid-fade.
- **Header at large text:** below 60rem the header wraps its controls under the name instead of overflowing. At 200% text on a 320 to 390px phone the page no longer scrolls sideways and the theme toggle stays on screen.
- **Tests:** three new e2e checks. The scroll entrances are live (computed `animation-name` and timeline on `.proof-item` and `.reveal`), nothing rests part transparent and contrast holds on every route with motion on, and the header fits at 200% text. The older axe checks run with reduced motion on purpose.
- **DESIGN.md:** a `data` typography token (Mona Sans Mono, 0.8125rem) declares the mono role for dates, counts and the email address.
- **Baselines moved:** none.

## 2026-12-29: Motion pass over the whole site

Requested by the site owner (`/impeccable animate`, whole website). Owner choices: GitHub charts draw in, arrival cue on jump links, GitHub tab fade, card and link hover feedback; keep the Home numbers static (no count-up); keep all restored entrances.

- **Bug fixed:** every scroll-driven entrance that wrote `animation-timeline: view()` next to a plain `animation` shorthand never ran in the built site. The CSS minifier folded the timeline into the shorthand, which Chrome rejects. Affected: the Home proof panel settling in, the `.reveal` card rise, timeline and stage-flow rails and markers, and the section-strip drawings. They now read the timeline from the `--view` token and play as described in DESIGN.md. The drawings beside case studies were not affected.
- **GitHub charts:** language bar and heat map reveal from the left, comparison bars grow from the left, once, on scroll.
- **GitHub tabs:** the new panel fades in over 250 ms when a tab is chosen.
- **Arrival cue:** jump targets (headings, case study cards) start in the accent and settle.
- **Hover:** link-holding cards take a faint accent tone; link underlines strengthen in 150 ms.
- **Reduced motion:** all of the above sit behind `prefers-reduced-motion: no-preference`; the hover tone and underline color still change, with no transition.
- **Verified:** tab fade, arrival, hover and chart reveal were sampled in Chrome with and without reduced motion; the language bar's reveal passes through 95%, 68%, 46%, 25%, 4% and 0% clipped across the scroll. `motion-capture` could not run on these pages (it reports scroll-driven animations as starting after readiness), so no filmstrip or reviewer pass was done.
- **Baselines moved:** none.

## 2026-12-29: Color pass over the whole site

Requested by the site owner (`/impeccable colorize`, whole website). Owner choices: stay with the one terracotta accent and use it better; apply it to drawings and flows, cards and sections, numbers and metrics, and the GitHub charts; use a warm ramp for the language bar.

- **New tints** (`global.css`): `--accent-wash`, `--accent-card`, `--accent-rail`, each a mix of the accent into its surface, so both themes follow. A unit test checks that ink, body and accent text stay at 4.5:1 or better on the card and wash tints in both themes (the dark card tint is 4%, not 8%, to keep that ratio).
- **Sections:** page heroes get a faint accent wash at the top right. The closing "Discuss a production AI role" card is tinted with an accent border, so it reads as the one call to action on the page.
- **Numbers:** result figures (Skills metrics, Experience results, GitHub tiles) are set in the accent text color. They were ink, the same as headings.
- **Flows and timelines:** stage-flow node rings and every rail (flows, vertical timelines, the Education degrees list) use the accent instead of grey.
- **GitHub languages:** the eight-hue bar is replaced by a ramp. The three largest languages take the accent from full to light, the rest take warm greys. Names and shares are printed beside every segment. In dark mode the accent steps get lighter, because a tint over the dark card would disappear. A 1px card-colored gap separates segments.
- **Baselines moved:** none; no text changed.

## 2026-12-29: Layout pass over the whole site

Requested by the site owner (`/impeccable layout`, whole website). Evidence: squint-test screenshots of every route at 1440px, a label-wrapping scan of every label at 11 widths from 320 to 1920px, and a drawing bounds check on all 20 illustrations in light and dark.

- **Education:** the separate "Degrees by year" timeline repeated the two degrees in the Degrees section below it. The section now shows each degree once, as a card on a vertical rail, newest first. The `timeline` heading is removed from `education.json` and its schema. Owner choice.
- **Forward-deployed page:** the three stages in the lifecycle flow link to their groups below. The group headings keep their names. Owner choice.
- **Evaluation strip (Experience):** centered in its band, with the view box cut to the drawing so it is balanced. Owner choice.
- **Projects rows:** the label column is 18rem (was 16rem), so "Document AI · Extraction · GraphRAG" fits on one line from 768px up.
- **SQL drawing:** the stacked plates reached 41 units above the drawing box and overlapped the card edge. They are scaled to fit inside it. All 20 drawings now stay inside their boxes.
- **Baselines moved:** education (timeline block removed) and fde (stage links).

## 2026-12-29: Typeset pass over the whole site

Requested by the site owner (`/impeccable typeset`, whole website). Evidence: computed-style table of every text role (42 combinations) across the built pages.

- **Labels:** the 72 uppercase mono labels (category, employer, issuer, exam code, kind) are now sentence case in Mona Sans 500, 0.9375rem, muted, with no tracking. Mono stays for dates, code and counts. The FDE "Personal project" tag uses the same label font. Owner choice.
- **Writing notes:** body text is 1.125rem with 1.65 line height in the existing 40rem column, about 60 characters a line (it was about 80 at 1rem). New token `--text-reading`. Owner choice.
- **Weights:** `strong` and `b` are 600, `h4` and `h5` are 600 at body size; the site has no 700. Case-study project names use line height 1.15 like Home rows. Metric values use tabular numerals; mono dates get a 1.4 line height.
- **Baselines moved:** text that CSS used to uppercase is now captured as typed, so the parity baselines for the affected pages were recaptured.

## 2026-12-29: Polish pass over the whole site

Requested by the site owner (`/impeccable polish`, whole website). Evidence: detector scan of every built page, tab-through focus check, target-size and tiny-text check, and desktop and phone screenshots of every route.

- **Missing token fixed:** four places used `--space-5`, which the spacing scale does not have (0.25, 0.5, 0.75, 1, 1.5, 2, 3rem), so the value was dropped and the padding or gap was zero. They now use `--space-6`: the About area rows, the Writing index rows, the stage-flow gap and rail length, and the gap above the timeline legend.
- **Writing index:** each note's drawing now sits in the right column from 48rem, list width 56rem. Hidden on phones.
- **Skills, Evidence in practice:** the figure scales to its column, so "80-81% to 92%+" stays on one line like the others.
- **Contact:** "hand-labelled" is now "hand-labeled" (US spelling, also in the Writing note). The channels column shares the right edge of the list above it.
- **Experience heading:** uses the `--text-statement` ramp step instead of a one-off clamp.
- **Left as is:** Mona Sans is a pinned choice, so the detector's overused-font note is intentional. "Catalogue files" in the agentest case study may be the repository's own term, so it is unchanged.
- **Baselines moved:** contact (the spelling change).

## 2026-12-29: Forward-deployed page, fuller Experience intro

Requested by the site owner ("check /fde/, can we improve it?"; "this is very short for Cognizant"). Picks: lifecycle flow at the top, cards grouped by phase, a drawing on each card, tidier cards.

- **Forward-deployed (/fde/):** a three-stage lifecycle flow (understand the problem, build the system, run and improve it) above the cards. The nine existing cards are grouped under those three headings, each with a small drawing (new "deploy" drawing; the rest reused), links aligned at the card bottom, and the personal-project marker is a bordered tag. Card text and links unchanged. New copy: the three phase names, the flow title and its stage notes (which only list existing card titles).
- **Experience intro:** the Cognizant sentence now names the classifier retraining and tuning, the LUIS to Azure CLU move, taking slow processing out of the request path, the dashboards, and the conversational reordering workflow for a consumer-goods client. All facts come from the existing role story. The Deloitte sentence also names generative AI and AI agents, and the SEO description matches.
- **Baselines moved:** experience, fde.

## 2026-12-29: Experience hero heading

Requested by the site owner: name healthcare AI and document AI separately, and add generative AI, agentic workflows and AI agents for Deloitte. New heading: "Healthcare AI, document AI, generative AI, agentic workflows and AI agents at Deloitte, warranty machine learning at Cognizant." Copy only. Baselines moved: experience.

## 2026-12-29: Experience career heading

Requested by the site owner. The heading above the three career steps now starts with "Machine learning": "Machine learning → Data science → Conversational AI → GenAI & agentic AI". Copy only. Baselines moved: experience.

## 2026-12-29: Experience visuals for every project

Requested by the site owner ("you only add art for one company?"). Picks: an AiEnsured drawing, flows for the other three Deloitte projects, a flow for the Cognizant warranty project, and one drawing per project instead of per role.

- **Art moved to projects:** each of the six project groups has its own drawing beside its title and summary (from 48rem). AiEnsured, which has no project groups, keeps a role-level drawing beside its bullets. Four new drawings: integrity, browser, entities, detect.
- **New flows (in each project story):** healthcare integrity, computer use, policy-entity extraction, warranty processing. Built only from the existing story text; the stage order was confirmed by the owner.
- **Baselines moved:** experience.

## 2026-12-29: Vertical timelines on Experience and Education

Requested by the site owner. Picks: Education shows degrees only; Experience shows roles only, newest first; narrow vertical rail on the left.

- **Timeline component** gained a `vertical` mode (always a left rail, 40rem column, rail draws downward) and an optional link per entry.
- **Experience:** "Roles by year" before the role cards. Entries come from the existing roles; each links to its role card (cards gained ids).
- **Education:** "Degrees by year" before the Degrees section. Entries come from the existing degrees. No new facts.
- **New copy:** two headings only ("Roles by year", "Degrees by year").
- **Baselines moved:** experience, education.

## 2026-12-29: Spot illustrations

Requested by the site owner ("illustrations for all work, don't clutter"). Picks: one per featured project, one per area on About, a header drawing on each Writing note, and Experience roles; style a mix of line drawings, soft filled shapes and isometric technical drawings.

- **New `Illustration` component** with 15 drawings (extraction, layout, RAG, graph, agent, SQL, Markdown, grouped fields, LoRA, prompt, trace, bars, limits, audio, classify). Content gets an `art` field: required on About areas and Writing notes, optional on case studies and Experience roles.
- **Placement:** Projects case studies (5), About areas (7), Writing note headers (11, replacing the generated hero art), Experience roles (2). Hidden on phones except About, where it is a small column.
- **Rules:** decoration only, `aria-hidden`, drawn once, hidden in print. Recorded in DESIGN.md under Art.
- **Baselines moved:** none (the SVGs add no text; parity passes).

## 2026-12-29: About page, more notes, how-it-works flows, stack by layer

Requested by the site owner ("more technical and profile related"; explain RAG pipelines, LangGraph and agents so people can hire me for broader work). Facts come from the public repositories (cloned locally for reading) and the resume master data. All additive.

- **About (new, under More):** short profile, seven areas of work each linking to a note or case study, a career timeline, how I work, and a contact prompt.
- **Writing:** six new notes (RAG pipelines, LangGraph workflows, agents with limits, read-only text to SQL, Markdown first document AI, seven calls instead of 117 fields), each with a flow. The two earlier notes gained a flow too. Index intro widened.
- **How it works flows:** new `StageFlow` component. Added to the five Projects case studies and the Experience stories for health insurance document extraction and prior-authorization processing.
- **Skills:** new "Stack by layer" section between Tools and Evidence, with its own index chip. It regroups tools already listed on the page.
- **Three more notes** (LoRA and QLoRA fine-tuning, prompt optimization with a holdout, testing agents from recorded runs), added when the owner approved the reasoning claims ("1 + you can add more"). Eleven notes in all.
- **Approved:** the first-person reasoning sentences (why grouping fields helps; the 25-step budget; why keyword search complements embeddings).
- **Baselines moved:** about (new), experience, projects, skills, writing.

## 2026-12-29: Art, animation, share image, Work with me, Writing

Requested by the site owner ("don't edit current things but make them additions; more visual art"). Picks: pipeline illustrations and generative art; Home hero graphic, page header art and strips between sections; animated hero and diagrams; search markup and a share image; a Work-with-me block; one or two write-ups on general topics.

- **Art (new, additive):** `DocumentFlow` on Home, `GenArt` in every page hero (not GitHub), `ArtBreak` strips on Experience, Projects and Skills. Drawn once, then still; decoration only; hidden in print and below their breakpoints. Rules recorded in DESIGN.md under Art. Overrides the earlier "no decorative imagery" rule at the owner's request.
- **Share image:** `public/og.png` (1200 x 630), used for og:image and twitter:image instead of the 512 px logo. Home also carries Person JSON-LD (name, job title, Deloitte, Gurugram, GitHub and LinkedIn), all facts already on the site.
- **Contact:** new section "Ways to work with me" between the hero and the channels: six rows (document extraction, generative AI applications, retrieval and knowledge systems, agentic AI, LLM evaluation, machine learning models) and a how-to-start line. Owner approved the wording and asked for the wider list.
- **Writing:** new page /writing/ under More (route table, sitemap, parity) and two notes, "Measure first: how I evaluate LLM document extraction" and "Reporting results with their limits". They use only facts already published on the site. Owner approved publishing both.
- **Already existing, not new:** page-to-page view transitions and hover/press motion.
- **Baselines moved:** experience, projects, skills (strip labels), contact (new section), writing (new).
- **Tests:** e2e guards for art never overlapping hero text at 1200/1440/1920, reduced motion showing the drawings static, and the two notes passing axe and overflow checks.

## 2026-12-29: Claude exam study materials page removed

Requested by the site owner. The page at /study-resources/ is deleted.

- **Removed:** the page, its content file and schema, its copy notes (docs/copy-changes/study-resources.md), its parity baseline, and its entries in the route list, the content config, the parity script, the baseline capture script and the routes unit test. Header "More" and the footer now list two secondary pages: Forward-deployed engineering and Education & certifications.
- **Links:** no other page linked to it. The old address now returns 404; a redirect was not asked for.
- **Kept for later:** the page text, content, schema, template, baseline and copy notes are stored in docs/archive/study-resources/ with steps to restore it. The folder is not built or linked.
- **Earlier entries** that mention the page stay as history.
- **Checks after removal:** check exits 0 with seven text-parity pages plus GitHub; the end-to-end suite runs 58 tests instead of 63 because five tests ran per route.

## 2026-12-29: Education page: Databricks, day-month dates, honest counts

Requested by the site owner after a read-through; the owner chose each change and gave the certificate folder.

- **Databricks added:** a "Databricks" group with three credentials from Databricks Academy, each checked by reading its PDF: Scalable Machine Learning with Apache Spark (V2), completed 29 March 2024; Machine Learning in Production (V2), completed 16 June 2024; Machine Learning with Databricks, an accreditation issued 16 June 2024. The folder held a fourth PDF that is a byte-identical copy of the accreditation, so it is not repeated. The certificates carry no verification link, so those cards show only the PDF link (the verify link is now optional in the content schema). The hero intro now ends "data systems and Databricks".
- **Dates:** "Issued October 14, 2026" and "Completed August 18, 2026" become "Issued 14 October 2026" and "Completed 18 August 2026" on all 13 dated cards, matching the day-month dates on Projects and Experience.
- **Repeated line removed:** "Certificate of completion issued by Anthropic Education." is gone from the four Anthropic course cards; the issuer is already above each title.
- **Machine Learning count:** the Specialization's three courses are marked "Part of the Machine Learning Specialization" and not counted again. The group reads "2 credentials, plus 3 Specialization courses", and the section intro says "12 course credentials" with the same note.
- **Degrees intro:** "A postgraduate degree in data analytics and decision sciences, after a bachelor's in computer science engineering." It now matches the newest-first order of the cards.
- **Baselines moved:** education.

## 2026-12-29: Forward-deployed engineering page: insurer service, clearer wording

Requested by the site owner after a read-through; the owner chose all four changes.

- **Intro:** it now says that at Deloitte the owner also designed and built a production document-extraction service for a large US health insurer, and that he is learning more about agentic systems "and the full customer lifecycle" (it said "end-to-end delivery", which understated the insurer work).
- **Deployment and integration card:** a second sentence about the insurer service and a link to its story on Experience, above the warranty link.
- **Problem discovery card:** "Partnered with … document solution designs aware of protected health information (PHI)" becomes "Worked with … document solution designs for work involving protected health information (PHI)". The new wording makes no compliance claim.
- **Headline:** "forward-deployed" stays on one line from 48rem up, so the headline no longer breaks after "forward-". Below that width it can wrap, so a 320px phone does not overflow.
- **Baselines moved:** fde.

## 2026-12-29: Skills page extended from the skill inventory

Requested by the site owner, who chose every item below after reading the findings: the old Skills page adds nothing new, the lead line and the tools list lagged behind the work, and current hiring data stresses agents, evaluation, retrieval and observability. Sources for the hiring data are secondary (a Heavybit analysis of 31 postings, LinkedIn's Jobs on the Rise 2026 list as reported by Dice, a DeepLearning.AI skills map), so they informed the choice and are not cited on the site.

- **Lead:** a sentence that matches Home ("I build agentic and generative AI systems, including healthcare and document AI, and measure whether they work.") comes first. The owner kept the previous sentence after it. The search description says "agentic and generative AI, document AI, and cloud systems".
- **Capability:** the multimodal document line gains the insurer service (finds the page, retries on a high-resolution crop, normalizes output).
- **Professional tools:** a Health insurance document field extraction entry, a Policy-entity extraction entry (Gemini 3 Pro, PaddleOCR), OpenAI computer-use-preview and Docker on the computer-use entry, and Azure Databricks, PySpark, Spark MLlib, pandas and scikit-learn on the warranty entry. Azure AI Foundry, Azure AI Search, AWS and WebSockets are in one "Deloitte, across projects" entry because the inventory confirms them for the role, not for one project; Azure AI Search is scoped to one internal service. The prior-authorization line says the revised pipeline went live in production in September 2026, which the owner confirmed.
- **Personal tools:** TRL (supervised fine-tuning, DPO, KTO, ORPO) on LoRA Fine-tune Studio, SQLGlot on the SQL agent, a Hinglish Turn Detection entry (PyTorch, custom classifier head and training loop), and AI coding tools (Claude Code, Codex, GitHub Copilot, OpenCode) labelled self-reported.
- **Evidence:** two results added, 9.7x faster and 95%+ per-field accuracy, both labelled "My measurement" with the 152 self-labelled documents. Seven tiles lay out as four then three on desktop.
- **Currently exploring:** Azure Event Grid and Application Insights removed (unconfirmed in the inventory); the group becomes "LLM observability" with "Langfuse (self-directed)", and the Forward-deployed engineering page's topic list follows. LangGraph + MCP and Ollama are marked "(in use)".
- **Baselines moved:** skills, fde.

## 2026-12-29: agentest on Home and Skills

Requested by the site owner, who chose the places and the wording.

- **Home:** agentest is the fifth card in "Personal projects", linking to its case study. The Home rows read their stack from the Projects content, so the row shows Python, pytest, OpenTelemetry and Git.
- **Skills:** agentest is the fifth entry in "Evidence in practice", after the four public repositories. It links to the case study on this site, so the card says "Read case study →" and opens in the same tab; repository cards keep "View repository ↗" and a new tab. The grid uses the balanced layout, so five cards sit as three above two.
- **Wording:** both use the Projects summary, "My 13 merged pull requests to agentest, an open-source tool that tests recorded AI-agent runs: test cases for 8 checks, three framework import examples, and a Windows test-suite fix."
- **Baselines moved:** home, skills.

## 2026-12-29: Projects page: agentest featured, jargon explained, agent repositories pointed to

Requested by the site owner, who chose each item. The owner also chose to keep the hero intro as it is and to take nothing from the previous Projects page (it has the same projects, and the GitHub profile button was already taken).

- **agentest featured:** the agentest contributions case study moves from "More case studies" to the end of "Featured case studies" and gets a fifth jump chip. The chip and card are named "agentest" so the chips and the Expand all / Collapse all buttons still fit on one row at 1440px. The summary now starts "My 13 merged pull requests to agentest, an open-source tool that tests recorded AI-agent runs:" so the shorter name still says whose work it is. GitHub still shows 13 merged pull requests and one open on 29 December 2026.
- **Jargon explained on first use:** optical character recognition (OCR), GraphRAG, layout priors, contour matches, AutoGluon's Mitra-v2 foundation model, TimesFM-3 as a time-series model, KKBox music-streaming data, the BankChurners bank-customer data, Hinglish (mixed Hindi and English) speech, and adapters (small add-on weights for a base model). GroundMark's "contour annotations" became "region-outline annotations".
- **Repository section:** "Recent repositories" becomes "Agent and tool repositories", because nothing on the page says the nine repositories are recent. "More case studies" ends with a link to it: "For agent projects, see the repositories at the end of this page." New required content field: `more.agents`.
- **Baselines moved:** projects.

## 2026-12-29: Experience follows the Home changes and takes three lines from the previous Experience

Requested by the site owner: rename the insurer project, carry the Home changes over, and take what is worth keeping from the previous Experience page.

- **Rename:** "Insurance document field extraction" becomes "Health insurance document field extraction" on Experience and on the Home card. Sentence case matches every other title on the site.
- **Broader wording, same as Home:** the headline reads "Healthcare document AI and agentic workflows at Deloitte, warranty machine learning at Cognizant." The intro says healthcare and insurance document AI, names the browser agent by what it does, and says "automotive warranty system" (the Home wording). The search description says "healthcare and insurance document AI".
- **Taken from the previous page:** "The grouped extraction revision went live in production in September 2026." (replaces "is in production"); the career intro now ends "Evaluation and operational reliability have remained part of that work throughout." (also removes a trailing space); the Deloitte career step lists grouped extraction, confidence-aware validation, Milvus retrieval, browser-agent tooling, and a production health insurance document service.
- **Not taken:** "Contributed Milvus retrieval" (the owner confirmed he built it end to end), the working-style claims (they live on Home and Skills), "AWS Lex" (the page says Amazon Lex), "Three separate projects" (the page says prototypes), the eyebrow above the headline.
- **Baselines moved:** experience, home (card title).

## 2026-12-29: Home takes three things back from the previous Home

Chosen by the site owner after reading the previous Home page; everything else on it was already in the new Home, with later corrections.

- **Areas I work in:** the four capability tiles (agentic systems; retrieval and document AI; evaluation and reliability; model adaptation and delivery) return to Home as a section after Personal projects, each with an example link: the computer-use story, the prior-authorization story, the prompt optimizer, LoRA Fine-tune Studio. One shared component and one source (skills.json) serve Home and Skills, so the wording cannot drift. The corrected wording stays ("manual review during evaluation", "monitoring").
- **View GitHub profile:** a third hero action, to the GitHub profile.
- **Cognizant in the intro:** "At Cognizant, I improved an existing automotive warranty system." This is the wording the content pass verified. The previous Home's "modernized automotive warranty systems using machine learning, NLP, and cloud automation" overstated the role and is not used.
- **Not taken:** the name-and-city line above the headline (the design rules forbid a label above a headline, and the city is in the availability line) and the "ahmad.m()" wordmark.
- **Baselines moved:** home, skills.

## 2026-12-29: Broader Home headline

Requested by the site owner, who chose the wording: the headline was limited to healthcare and document AI. Market check: "AI Engineer" is the umbrella title, and "agentic" and "generative" are the common specialisms in 2026 job postings.

- **Headline:** "Production AI Engineer shipping agentic and generative AI systems, including healthcare and document AI." The phrase "healthcare and document AI" stays whole. Every part is backed by work on the site (browser agent, LLM extraction, prior authorization).
- **Size:** the Display token goes from 80px to 72px on desktop (4.5rem), the headline may be 30 characters wide and balances its lines, and the phone size is 32px. Four lines on desktop, four on a 390px phone.
- **Matching wording:** the search description, the intro ("I build LLM and agent systems and measure whether they work", plus the browser agent at Deloitte) and the professional-work intro ("generative AI, document AI, agentic workflows, and production machine learning"). PRODUCT.md's positioning line says the headline gives the field and the domain.
- **Baselines moved:** home.

## 2026-12-29: agentest contributions added to Projects

Requested by the site owner, from the resume master data note on the work (13 merged pull requests, one open at the time of writing).

- **Where:** a case study under "More case studies" on Projects, named "agentest contributions" (category "Open source · Agent testing"), not under Experience, because it is personal open-source work.
- **What it says:** 13 merged pull requests between 29 November and 2 December 2026 to a tool maintained by someone else: passing and failing test runs for 8 checks, offline import examples for DSPy, Strands Agents and Langroid, a Windows fix for 24 failing tests, and a documentation fix.
- **Limits stated in the card:** contributor, not owner or maintainer; the maintainer co-authored some commits; the import examples use hand-written runs, so no live agents; the retry-rule test was still an open, unreviewed pull request on 29 December 2026; a promised fixture is not merged; line counts are mostly test data.
- **Not claimed:** the project's size or results, maintainer status, or live use of the three frameworks.
- **Baselines moved:** projects.

## 2026-12-29: Critique re-run fixes (all 20 findings; score 24/32)

Site-owner choices: fix all 20 findings, show "Data science and AI since September 2022" as the experience signal, add the insurer extraction project as a fourth Home card, keep the 80px headline on Experience too.

- **Proof panel (F3, F4, F19):** the panel has its own heading, "Team results from internal evaluations", so "Team result ·" no longer starts every tile. Each tile lists two facts, one per line, and ends with an underlined "Read the story →" line instead of a corner arrow. The note keeps only "Each linked project story says which parts were mine."
- **Hero (F2, F5, F9, F16, F13):** the intro drops the Cognizant clause (the cards carry it). A quiet line under availability gives the start date and degree, with a link to Education and certifications. "View professional work" is now "See the results" and jumps to the proof panel. On phones the two hero buttons share the row equally.
- **Professional work (F6, F7, F18):** four cards in two rows, newest first: insurance document field extraction (9.7x faster average processing; 95%+ field accuracy against my own labels, as the page states), prior authorization, computer use, warranty. The role and period sit on two lines, and the contribution text uses ink.
- **How I work (F1):** the paragraph now names the cases with their published numbers: seven grouped calls instead of one 117-field request, 152 hand-labeled documents, recall 79% to 88% (internal evaluation).
- **Header (F14):** Contact is an outlined button in the desktop nav and the phone bar.
- **Names (F8, F15):** kept on purpose: employer work is a "project story", personal work is a "case study"; the Home intros now say so. The nav label "Claude exam prep" is "Claude exam study materials" (short "Study materials"); the page heading is unchanged.
- **Projects (F10, F11):** the sticky bar is one row (its label is for screen readers only) and the scroll offset follows; the "Video Summarizer" chip, which is not a featured study, is removed.
- **GitHub (F12):** the Stars caption reads "Across public repositories I own".
- **Diagrams (F17):** the personal-projects intro now says most case studies include architecture diagrams. Employer systems get none: their architecture is not published.
- **Accepted (F20):** the 80px headline on Experience stays, as on Home.
- **Baselines moved:** home, projects, github.

## 2026-12-29: Polish pass (critique F17, F19, F20, F21, F24; evidence labels; DocLayout v3.2.0)

Choices made by the site owner: the theme toggle shows the destination icon, the 17 repository case studies get their own evidence label, and DocLayout gets a new release.

- **Theme toggle (F19):** light mode shows the moon and dark mode the sun, matching the label ("Switch to dark mode" / "Switch to light mode"). Before, the icon showed the current mode while the label named the other one.
- **Phone menu (F20):** a scrim (ink at 28%) dims the page behind the open menu. A tap outside still closes it.
- **Wordmark (F21):** the name in the header is marked as the current page on Home. PRODUCT.md describes the wordmark as the name set in the text face (F24).
- **Selected projects intro (F17):** "Built outside my employers. Each case study covers the problem, my decisions, the evidence, and the limits."
- **Evidence labels:** 17 case studies that describe repository contents are labelled "What’s in the repository". DocLayout, Hinglish Turn Detection, Corrective RAG Tutorial and Customer Churn Prediction keep "Evidence", because their text covers more than the repository.
- **DocLayout v3.2.0:** the portfolio card now installs `v3.2.0`, names GPT-6.1 Sol as the default page model and mentions the optional quote retry. The release fixes two problems found while preparing it: the wheel did not include the new bundled font, and the workbench showed the page-model fallback message as a plain caption.
- **Detector on the live pages:** two warnings, both accepted by the site owner. The Home headline is 80px (67 characters, about 31% of the viewport height) and stays: it is the page's signature and drops to 36px on phones. Mona Sans is flagged as an overused font and stays, as chosen in direction A.
- **Baselines moved:** home (intro, DocLayout stack), projects (labels, DocLayout card).

## 2026-12-29: Typeset pass (critique F15, F23; weights)

Two choices made by the site owner: the phone headline is 36px (four lines), and the Home headline uses the same weight (450) as every other page's.

- **Phone headline (F15):** below 40rem the Home headline is 2.25rem and no longer capped at 17 characters. It takes four lines at 390px instead of five, and the buttons end at 637px of an 844px screen instead of 695px.
- **Heading weight:** Home was the only page at 420; all headings are now 450. The Skills "How I work" list follows the same rule (subheading 28px, item headings 20px at 450); only body-sized h4 labels stay at 600. Buttons were already one weight (500).
- **Secondary text (F23):** light-mode `--muted` goes from #6b6963 to #635f59, so company and category labels on cards are 5.25:1 (was 4.54:1). DESIGN.md updated.
- **Baselines moved:** none (text unchanged).

## 2026-12-29: "How I work" tiles moved to Skills

Owner decision: the four tiles cut from Home stay on the site. They are now a "How I work" list under the AI system lifecycle on Skills, and Home's "See skills in context" button links to that section. Two words changed for consistency with the rest of the site: "human review" is "manual review during evaluation" and "observability" is "monitoring". Baselines moved: home, skills.

## 2026-12-29: Distill pass (critique F3, F4, F5, F12)

Approved by the site owner ("one by one"). The three positioning claims (headline, intro sentence, proof note) are all still present.

- **Lead cut to two sentences (F3):** from 57 words and four sentences to two. The name is in the header and the location moved to the availability line ("Based in Gurugram, India. Open to ...").
- **One filled button per screen (F4, F5):** the phone header's Contact is now a plain link like the desktop nav, so the page's own "Contact me" is the only filled action.
- **How I work (F12):** the four generic tiles are gone. The section keeps the method statement and links to Skills, where the same capabilities appear with evidence.
- **Baselines moved:** home.

## 2026-12-29: Clarify pass (critique F1, F2, F6, F7, F8, F9, F11, F13, F14, F25)

Approved by the site owner ("one by one"). Every fact comes from existing site content or the owner's earlier answers.

- **Availability (F1):** a line under the Home lead: "Open to full-time production AI engineering roles, remote-first preferred, and to focused consulting."
- **Visible email (F2):** the closing panel (Home, Experience, Projects) shows "Or email <address>", and the footer's email link is labeled with the address.
- **Ownership per metric (F25):** each Home metric starts "Team result", and the note says each project story shows which parts were the owner's.
- **Metric links (F6):** each tile has a corner arrow that moves on hover.
- **Outcomes on cards (F7):** the computer-use and warranty cards end with their result (38% to 80% task completion; recall 79% to 88%), both already shown in the metric strip.
- **One name per bucket (F8):** Home calls the two buckets "Professional work" and "Personal projects", with matching buttons.
- **Role and years (F11):** each professional card shows role and period under the company.
- **Stack on rows (F13):** each Home project row lists its first four stack items, read from the Projects content. A source link was left out: the whole row is already a link, and a second link inside it would compete.
- **Link names (F14, F9):** "Read project story" and "Read case study" carry the project name for screen readers; the footer's profile link is "GitHub profile" (the page is "GitHub activity"); the "Forward-deployed AI" page is "Forward-deployed engineering".
- **Baselines moved:** home, experience, projects.

## 2026-12-29: Layout pass (critique F10, F16, F18, F22)

Approved by the site owner ("one by one", starting with layout). No copy changed.

- **One page order everywhere (F10):** `src/routes.ts` now lists the primary pages first, then the three under "More", so the header, phone menu, footer and sitemap agree. The phone menu starts the secondary pages as a separate group under a hairline.
- **Section buttons (F16):** the professional-work button moved from above its list to below it, like the projects button.
- **Hero actions (F18):** the hero uses the proof strip's four columns; the actions start on its fourth divider and end at the container edge (measured within 1px from 1024 to 1920px).
- **Footer (F22):** the page row follows the header's order, and a last row carries "© year" and Back to top. The site map keeps every page, because it is the fallback for the three pages behind "More".
- **Baselines moved:** home.

## 2026-12-29: Owner answers after the content pass

- **Computer-use project:** the owner built it end to end, so Home, Experience and the forward-deployed page now say "built end to end" instead of "contributed".
- **9.7x:** the note now states it is the average time per document across all the documents the owner ran, against the earlier design.
- **Unchanged by decision:** "multi-agent" stays; Azure OpenAI hosting stays; the exam-prep page claims stay as written.
- **Deep Learning A-Z certificate:** the two PDFs on file are byte-identical, so it stays listed once.
- **Baselines moved:** home, experience, fde.

## 2026-12-29: Final content pass (all pages)

Approved by the site owner ("check all pages in parallel ... final pass for content"). Six reviewers read every page against the owner's résumé master data. The changes below make claims match the evidence; no number, date or employer changed.

- **Evidence level stated:** Home metrics now say "internal evaluation"; Skills outcomes say "Deloitte team result"; Experience separates team results (prior authorization, computer use, policy entities) from the insurer project, whose accuracy is against documents the owner labeled himself.
- **Claims trimmed to what is documented:** Cognizant work is described as retraining, dashboards and moving heavy NLP processing to Azure Functions (not "modernized systems"); the unsupported "CLU calls stayed in FastAPI" and "prompt-token use" sentences are gone; "went live in September 2026" became "is in production"; the three healthcare integrity projects are called prototypes; "human review" became "manual review during evaluation"; Experience intro says the owner "built agentic workflows" instead of implying they ran in production.
- **Plain language:** CLU, LUIS, PHI, RAG, MCP, PEFT, NLP, FMCG, B2B, SLA and RPA are spelled out at first use; "AWS Lex" is "Amazon Lex"; "U.S." is "US"; date ranges use one style; forward-deployed engineering is defined on its page.
- **Duplicate removed:** Education listed one Udemy certificate twice under two titles (same credential ID). It is listed once; the count is 12. Two Coursera titles now match the issuer's.
- **Search descriptions:** every page description is third person and at most 160 characters.
- **Navigation and labels:** "Claude study guides" is "Claude exam prep" (short "Exam prep"); the GitHub page is "GitHub activity" in its title, heading and snapshot section; "What to know" is "Disclosures"; "X (Twitter)" is "X"; the GitHub contact line is "See my code on GitHub".
- **GitHub page:** removed the "Next step: not announced yet" line from project cards, "Last reviewed" shows a written date, and a saved-data note appears when the latest export cannot be reached.
- **Parity gate:** the GitHub check fetched a live export that changes daily, so it failed on any day after the baseline. Both baseline capture and the check now serve the bundled snapshot instead.
- **Baselines moved:** home, experience, projects, skills, fde, education, study-resources, github, contact.

## 2026-12-29: Copy pass (five fixes)

Approved by the site owner after a review of all site copy against current guidance for portfolio writing. No fact changed.

- **Experience headline and intro:** the abstract headline ("LLM architectures and event-driven cloud systems.") is now "Healthcare document AI at Deloitte, warranty machine learning at Cognizant." The intro no longer repeats Home; it says what the page holds in two sentences.
- **One claim, one place:** the working-style claim (research existing solutions, weigh quality against cost, regression-test) stays on Home. The prior-authorization "What I learned" block keeps only what is specific to that project.
- **Healthcare jargon:** the Home intro now glosses prior authorization ("an insurer’s approval step before care").
- **Abbreviations:** "CU" is spelled out as Content Understanding on Experience and Skills; "NPI/EIN" is spelled as provider (NPI) and employer (EIN) identifiers.
- **Contact:** the GitHub line now starts with a verb like the other channels ("Browse my GenAI engineering work…").
- **Baselines moved:** `home`, `experience`, `skills`, `contact` (text only).

## 2026-12-28: Experience adds the insurer extraction project

Approved by the site owner, who pointed to their resume master data as the source of facts. A cross-check of every number, date, title and employer on the site against that data found no mismatch. The one gap was a Deloitte project confirmed by the owner on 2026-12-17 and not yet on the site.

- **Added:** "Insurance document field extraction", first in the Deloitte project list: production service for a large US health insurer; 9.7x faster than the earlier sequential design; 95%+ average field accuracy over 152 documents the owner labeled by hand (stated as the owner's own ground truth); the redesign is the owner's work and is in production. Baseline moved: `experience` (added blocks only).
- **Left out on purpose, per the source's own rules:** the client name (descriptor only), the internal service name, the vision model name (its public name is flagged unconfirmed), and a figure from a different project that was only a proof of concept.
- **Kept off the site:** every private personal detail in the source folder.

## 2026-12-28: Positioning and font subsetting

Approved by the site owner (all three positioning claims together; font subsetting: yes).

- **Positioning:** the Home headline keeps the domain claim (healthcare and document AI). The intro gains one sentence for the working style: "I build AI systems, ship them, and measure whether they work." The proof note keeps the limits claim. `PRODUCT.md` Positioning updated. Baseline moved: `home`.
- **Fonts:** both variable fonts subset to Latin, Latin-1, general punctuation, the arrows and symbols the site uses, with every axis (weight, optical size) and every layout feature kept. 171 KB to 121 KB (Mona Sans 137 KB to 101 KB, Mona Sans Mono 39 KB to 21 KB). Layout is identical to the original fonts on 9 routes at 390 and 1280 px (page height and total text width match). A first attempt that dropped some layout features (`rlig`, `aalt`, fractions and similar) changed line widths by about 0.7% and wrapped text onto extra lines; it was rejected. Font pins in `tests/diagrams/manifest.json` regenerated.

## 2026-12-28: Extraction pass

Approved by the site owner (`/impeccable extract`). No visible change: the computed style of all 8,062 elements on 10 pages at 390 and 1280 px is identical before and after.

- **Tokens:** `--tap` (2.75rem) replaces 40 copies of the target size; `--duration-base`, `--duration-exit` and `--ease-out-expo` replace the repeated menu and disclosure timings.
- **Shared classes:** `.action-link` (three identical scoped rules: certificate, example and institution links) and `.bullets` (three identical rules: role bullets, story lists, case-study decisions) now live in `global.css`.
- **Left alone on purpose:** values used twice or fewer, and rules that look alike but differ in intent. Media-query breakpoints stay literal because custom properties do not work there.
- **Fixed:** DESIGN.md still listed the `lg` radius that the distill pass removed.
- **Baselines:** none moved.

## 2026-12-28: Performance pass

Approved by the site owner (`/impeccable optimize`). Measured on a throttled phone (390 px, 4x CPU, 1.6 Mbit/s, 150 ms), median of three, before and after.

- **Font preload removed.** It held back first paint: first paint 2.1 to 2.7 s became 1.5 to 2.0 s, and Home's largest paint 3.7 s became 1.8 s (other pages 2.3 to 2.7 s became 1.7 to 2.1 s).
- **Fallback fonts retuned** so the swap does not move text. The Arial fallback was 3% too narrow (101.3% became 104.4%) and made Home shift by 0.049. The mono face had no fallback at all and shifted Contact by 0.039; it now has one. Layout shift is 0 on all nine pages.
- **Certificate badges** are WebP at 240 px (80 px shown, 3x for sharp screens): 1,054 KB became 66 KB. Education transfers 416 KB less on first view.
- **Contact:** the Copy address button holds its place (invisible) until the script confirms it can copy, so it no longer pushes the lines below it down. Without script it is removed from the layout.
- **GitHub page:** the hardening pass had made a loading card visible on the default tab by accident (a later `display: flex` rule beat its `display: none`). Fixed, with a test.
- **Tried and dropped:** `content-visibility: auto` on case studies. A full relayout of Projects costs 18 ms, so it gained nothing measurable.
- **Not done, needs your go-ahead:** subsetting the two font files (171 KB, the largest transfer on every page) needs the `fonttools` tool, which is not installed here.
- **Baselines:** `education` (badge paths only).

## 2026-12-28: Hardening pass

Approved by the site owner (`/impeccable harden`).

- **Probed, no change needed:** the GitHub page with the latest feed down, both feeds down, invalid JSON and a hanging feed (snapshot shows at once; the error state has Retry and a profile link; no console errors); text spacing overrides (WCAG 1.4.12); right-to-left layout; blocked fonts and images; blocked storage for the theme; the arcade pausing on blur, tab hide and scroll-away.
- **Long unbroken words** (a URL or a compound term) widened the page in about twenty components. `main` and the footer now wrap them.
- **Windows high contrast:** the current page-index chip, the primary button, a chosen game and the primary GitHub action were told apart by fill only, which that mode removes. They now take system colours, and the proof panel keeps an edge.
- **GitHub error card:** the Retry button and the profile link no longer touch each other, and the link has a 44 px target.
- **Arcade:** a press whose pointer had already vanished (a scroll cancelled it) threw before the press registered. The press now registers first and capture is optional.
- **Tests added:** retry recovers after the data comes back, a long word does not widen four pages, forced-colours states differ.
- **Baselines:** none moved.

## 2026-12-28: Critique fixes

Approved by the site owner (`/impeccable critique`, "fix every P0 to P2 finding yourself"). Two independent assessments (a design review in a real browser, and the automated detector with measurements) fed one scored report.

- **Phone header has a Contact button** beside the menu button, hidden on the Contact page and from 60rem up (the desktop bar already has the link). Recruiters were two taps from the one action the site exists for.
- **"More" names the current page.** On Forward-deployed AI, Education and the study-guides page the button reads that page ("Forward-deployed AI", "Education", "Study guides") instead of "More".
- **"Claude exam prep" is now "Claude study guides" in the navigation, footer and 404 list.** The old name could be read as the owner preparing for an exam. The page's own heading is unchanged.
- **Home hero actions sit beside the lead copy.** The action column moved in from the far right edge to just past the lead, so the eye does not cross a blank gap to find them.
- **Forward-deployed AI "Learning direction" topics use the shared tag style** (hairline, no control border), so only real controls carry the control border. This also removes a duplicate style block.
- **Projects:** the chip label is "Jump to a case study" (one chip lands in the long list, not the featured four), and the "More case studies" rows are tighter (about 30 px less per row).
- **Skills:** the "View repository" links line up at the bottom of their cards.
- **GitHub:** "Total contributions" is now "All-time contributions", next to "Contributions: past 12 months", so the two figures no longer look like a mistake.
- **Date ranges all use an en dash** (three used a hyphen).
- **Header tint** is 97% canvas (was 92%), so headings no longer ghost through it.
- **Declined, with reasons:** a résumé link (there is no résumé file in the project; the owner supplies the PDF, then a link goes in the Home hero, Contact and the footer); case-study thumbnails (no images exist, and the diagrams already open inside each study); moving the Arcade out of GitHub activity (an owner-kept feature, already behind its own tab, with Overview as the default); Home h1 line breaks on phones (both wrap modes leave one short line).
- **Baselines moved:** `projects` (chip label), `experience` and `education` (dash), `github` (label). `fde` unchanged.

## 2026-12-28: Distill pass

Approved by the site owner (`/impeccable distill`).

- **Home hero now has two actions.** "View GitHub profile" is removed from the hero. The profile stays one click away in the header ("GitHub activity"), the footer, and the Projects and GitHub pages, so the hero keeps the two actions that matter to a recruiter: contact and the professional work.
- **Dead code removed.** The unused `.text-link` rule and `--radius-lg` token are gone from `global.css`. Nothing in the source, DESIGN.md or tests referred to either.
- **Baselines:** `home` recaptured (only the removed hero action differs); `contact` recaptured (only the "Copy address" button from the Delight pass differs).

## 2026-12-28: Overdrive pass

Approved by the site owner (`/impeccable overdrive`; direction picked from three options: live section index, project morph between pages, or stop).

- **Live section index.** The "On this page" bar on Education and Skills is now pinned under the header, and the chip of the section you are reading is filled with ink as you scroll. The Projects chips and expand/collapse buttons are pinned from 64rem up and track the case study in view. Anchored sections land clear of the header and the bar (`scroll-padding-top`). On phones the chips scroll sideways, keep the current one in view, and the label is visually hidden to give the chips the full row.
- **Built with a short script, not the CSS-only `:target-current`.** The CSS route only works in Chrome and Edge 140+; a 25-line scroll listener works everywhere. It marks the current chip with `aria-current="location"`, so screen readers get the same state.
- **Not built:** the project morph between pages (deep links land mid-page, so the shared-element transition could land on the wrong frame).
- **Baselines:** none moved (text and order are unchanged; only position and state).

## 2026-12-28: Delight pass

Approved by the site owner (`/impeccable delight`, implement as I go).

- **One moment, and it is a useful one.** Recruiters often read mail in a browser with no mail app behind the `mailto:` link, so Contact now has a "Copy address" button next to the address. It appears only when JavaScript runs, copies the address, reads "Copied" for 2.5 seconds and announces "Address copied to the clipboard." to screen readers. If the browser refuses, it says so and points to the selectable address.
- **Nothing else was added.** The audience is deciding whether to hire, so there is no celebration, easter egg or sound. The 404 page already states the problem and offers every page.
- **Baselines:** `contact` recaptured; the only difference is the button label.

## 2026-12-28: Motion pass

Approved by the site owner (`/impeccable animate`, implement as I go).

- **No new focal moment.** The site is for reading, so the one authored moment stays on Home (the four results settling in). Everything added explains a state or keeps continuity.
- **Page to page:** cross-document view transitions (200 ms crossfade, header held in place); the hero entrance fade now runs only where that is unavailable. **Theme toggle:** the new colours wipe in from the top (350 ms) instead of flipping in one frame. A crossfade was tried first and drew every line of text twice (dark mode tracks wider), so it was replaced; the wipe is linear over 300 ms because an ease-out curve finished most of it in 100 ms.
- **Feedback:** controls change colour over 150 ms on hover and sink 1px while pressed.
- **Menus and disclosures:** the More menu and the phone menu fade and drop 6px when they open and leave faster; disclosure chevrons turn and disclosure content fades in (the height is not animated: a 2,400px case study reads as a jump).
- **Reduced motion:** every addition is behind `prefers-reduced-motion: no-preference`; with reduced motion the states change at once. Browsers without view transitions, `@starting-style` or `::details-content` fall back to the previous instant behaviour.
- **Review:** the motion reviewer asked for seven fixes (tall-disclosure jump, doubled text on theme change, lagging colour transitions, hero fade replaying under the page transition, menu exit curve, fade duration); all applied.
- **Accepted trade-off:** in browsers with view transitions the hero entrance fade no longer plays on a cold load or refresh (the page simply appears); it was removed so it would not replay under the page crossfade.
- **Baselines:** none moved (no text or markup changed).

## 2026-12-28: Bolder pass

Approved by the site owner (`/impeccable bolder`, target: every page headline).

- **Page headlines are larger.** `--text-display` goes from 4rem to 5rem at its top (2.25rem to 2.5rem at the bottom), with tighter tracking (-0.03em) and line height 1.06. Home keeps its own rule at the same tracking. The previous cap of 4rem was a deliberate limit against three-line headlines; the owner chose the bolder size, and the lead paragraphs and sections below are unchanged so the headline carries the page.
- **Baselines:** none moved (no text changed).

## 2026-12-28: Structure pass

Approved by the site owner (`/impeccable shape`, whole-site structure, implement straight away).

- **No page was added, renamed, merged or removed.** The nine routes, their URLs and the header order stay as they were.
- **Footer site map.** Experience, Projects, Skills, GitHub activity and Contact are in the header bar, but Forward-deployed AI, Education & certifications and Claude exam prep sit behind "More" and had no other link on most pages. The footer now has a second row (`nav` labelled "Site pages") listing all nine routes from `src/routes.ts`.
- **"On this page" index** on Education (4 sections) and Skills (5 sections), after the lead paragraph, in the same chip style as the Projects jump links. Chip labels are the sections' own headings; Skills sections gained `id`s for them. The chip styles moved from the Projects page into `global.css` so the three pages share one rule.
- **Tests.** The footer e2e check now also counts the site map links and uses an exact name for the "GitHub" link (the footer also holds "GitHub activity"); new e2e check that every index link on Education and Skills lands on exactly one `main section`.
- **Baselines:** `skills` and `education` recaptured. Compared with the old baselines the only difference is the added "On this page" label and chips (verified block by block). Footer text is outside `main`, so no other baseline moved.

## 2026-12-28: Colour pass

Approved by the site owner (`/impeccable colorize`, implement as I go).

- **Result of the audit:** the palette did not change. Terracotta stays the only accent and it already has one role each (actions, links, current page, focus, proof numerals). Nothing carries meaning by colour alone: GitHub language colours sit beside names and percentages, and the heat map has counts. No hue was added.
- **Browser surfaces now use the palette.** Added a `theme-color` meta tag so phone browser chrome matches the page, and the theme toggle updates it from the rendered canvas. The manifest `theme_color` and `background_color` were dark (#181715) while the site opens in light; both are now the light canvas. Added `accent-color`, `caret-color` and `scrollbar-color` on the page root.
- **Guard:** `tests/unit/tokens.test.ts` checks that the meta tag and manifest equal the light canvas token.
- **Baselines:** none moved.

## 2026-12-28: Layout pass

Approved by the site owner (`/impeccable layout`, implement as I go).

- **No card alone on the last row.** FDE "Foundations" had 9 cards in 4 columns (4, 4, 1); Education had 3+2, 3+1 and 3+1 rows; Skills "Core capabilities" had 3+2. A new `balanced` grid picks the columns from the card count: FDE is now 3 by 3, the 4-card lists are 2 by 2, and the 5-card lists are three cards over two wider cards. Between 40rem and 72rem it is two columns with an odd last card spanning the row. Phones stay one column.
- **Certificate cards.** The badge image sat beside the title in some cards and below it in others, depending on how long the title was. It now sits beside the text in every card and wraps below only when the card is narrow.
- **Study resources note.** "Both formats contain the same practice questions." was a half-width box under two full cards. It now spans the same width as the cards above it.
- **Baselines:** no text or order changed.

## 2026-12-28: Typography pass

Approved by the site owner (`/impeccable typeset`, implement as I go).

- **One label role.** Card and row labels had drifted: 13px uppercase in some places, 15px uppercase in cards (the `.card p` size rule won over the label rule), 15px sentence case for employers and categories, and sans for the Home row categories. All of them are now the documented Label role: mono 500, 0.8125rem, 0.08em, uppercase by CSS, set by a single rule. The label column in the Home and Projects row lists went from 14rem to 16rem so two-word categories do not break after the separator.
- **Small headings.** h4 and the metric labels (16px) no longer take the -0.02em display tracking and h4 has a 1.3 line height instead of 1.12, so a heading that wraps on a phone is not cramped.
- **Lead text.** The paragraph under the h1 and the closing text now share one line height (1.5); the closing text was 1.6.
- **Dark mode.** Running text gets 0.01em of tracking and weight 420 (code is excluded) to offset how light text on a dark surface looks thinner.
- **Font loading.** Added a resized Arial fallback face (size-adjust 101.3%, ascent 107.6%, descent 31.6%) so the swap to Mona Sans does not move text. The font was already preloaded.
- **Long words.** Paragraphs wrap long tokens such as SQLite/PostgreSQL at large text sizes, as headings already did.
- **Baselines:** the words did not change. The parity baselines for Home, Projects and FDE were recaptured because the rendered text of those labels is now uppercase; a script confirmed the old and new baselines are identical when case is ignored.

## 2026-12-28: Copy rewrite, critique and audit fixes

Approved by the site owner (copy rewrite scope: "All site copy"; critique and audit: "fix every P0 to P2 finding").

### Copy rewrite (Humanizer pass)

- **What:** Every page's prose was rewritten for plain, direct wording. Facts did not change: names, employers, dates, numbers, links, tool names and certification titles are identical. A script compared each content file with its pre-rewrite copy (same keys, same array lengths, same numbers and non-prose values).
- **Where:** one record per page with the before and after of every changed string is in `docs/copy-changes/` (home, contact, experience, fde, projects, skills, study-resources, education). Changed: Home 16 strings, Contact 7, Experience 19, FDE 3 (plus the intro below), Projects 20, Skills 14, Exam prep 1, Education 11.
- **Availability wording:** Home closing, Contact intro and Contact SEO description now say "full-time production AI engineering roles, remote-first preferred, with any location considered", plus focused consulting. "I'm selective about new roles" was dropped.
- **Home metric labels:** "Structured-extraction accuracy", "Fax-classification accuracy"; details now read "Prior authorization · 500-file batches" and "Internal evaluation · improved from 79%".
- **Baselines moved:** home, contact, experience, fde, projects, skills, study-resources, education.

### Critique and audit fixes

- **Owner's name:** header brand is now "Ahmad Mujtaba" (was "ahmad.m()"); the Home hero intro starts "I'm Ahmad Mujtaba, based in Gurugram, India."
- **Navigation labels:** "Forward-deployed AI", "Education & certifications", "Claude exam prep", "GitHub activity".
- **Closing call to action** (`ClosingCta`, copy in `home.json`) now ends Home, Experience and Projects.
- **Experience:** deep links like `/experience/#prior-authorization` open that project's story; the "Career progression" label above the career heading was deleted; the "Reported results" sections are plain blocks (no duplicate landmark names); project titles (h4) are larger.
- **Projects:** headings now nest (h2 section, h3 case study, h4 parts, h5 install). Groups are renamed "Featured case studies", "More case studies", "Recent repositories"; the jump label is "Jump to a featured case study". The 17 more case studies are compact index rows; the repository cards lost their 01-09 numbers.
- **No boxes inside cards:** Home "My contribution", Experience results and scope note, case-study install block, and every disclosure are set off by rules instead of a second bordered surface.
- **Skills:** evidence cards lost their numbers; the seven "Currently exploring" cards became plain rows with a link to the forward-deployed AI page.
- **FDE:** only the personal-project card carries a label; the intro says the rest come from professional work.
- **Contact:** LinkedIn and GitHub stay in view; Signal, Telegram, X, Instagram and Facebook sit under "More ways to reach me". The duplicate "View GitHub profile" hero button was removed.
- **404:** the "404" label above the heading was deleted; the page links to every other page.
- **Phones:** the interactive diagram frame is hidden at 40rem and below (the "Open ... in a new tab" link stays).
- **Colour:** primary button hover uses `--accent-fill-hover` (5.36:1; the old brightness filter gave 3.98:1). `--accent-text` in light is #8f5340 (5.00:1 on cards, was 4.54:1). The dark proof panel is now paper-coloured like the light one is ink-coloured, so it always stands apart from the page.
- **Type and radii:** every font size and radius is a token (`--text-*`, `--radius-xs`, `--radius-pill`) and DESIGN.md lists the full ramp. The page h1 is capped at 4rem. Body measure is 60ch.
- **Motion and print:** smooth scrolling only when reduced motion is not requested. Print always uses the light tokens and gives the primary button a border.
- **Large text:** long words wrap in headings and cards, and the header and role cards no longer widen the page at 200% text size.
- **Footer links and brand** change on hover.

### GitHub page

- **Copy:** each tab opens with one sentence under its heading (Overview "At a glance", Projects "What I'm building", Activity "Year in review", Impact "Open-source impact", Arcade "Contribution arcade", Animations "Contribution animations"). The snapshot panel lost the repeated "Repository stars", "Public repositories" and "Current streak". The release timeline sits behind "Browse releases". The old advanced-metrics anchor behaviour was removed.
- **Design:** compact hero on every tab but Overview and on phones; the heatmap's lightest two levels have a clearer step; the Projects filters share one even grid; the heatmap opens scrolled to the newest weeks on phones; switching tabs drops URL parameters that belong to other tabs.
- **Speed:** every tab is server-rendered with its heading, so each `?tab=` link reaches Lighthouse mobile 100 (LCP about 1.4 s).

### Diagram pages

- The generated diagram viewers under `public/diagrams` (57 pages) were patched so that axe reports nothing in light or dark, in all four presets, or with the toolbar panels open (456 page states plus 266 with a panel open).
  - Names and structure: button and node labels now contain their visible text, the diagram SVG uses `role="group"` instead of `role="img"`, card headings are `h2` instead of `h3`, and chapter buttons get their label from CSS.
  - Contrast: in the light themes the cyan accent (`--frontend-stroke`) went from #0891b2 to #0c6a84, and the preset variants were darkened by the same amount. The green, amber, orange and red status strokes were darkened, the faint text colour of the three non-default presets was darkened, and the preset menu sub-labels use the muted text colour. Dark themes are unchanged.
  - Landmarks: the page container has `role="main"` and the top action bar is a labelled `region` instead of a `toolbar`, so axe best-practice rules (`landmark-one-main`, `region`) also pass on every page.
  - `tests/diagrams/manifest.json` was regenerated for the new files and `npm run check` pins them.

## 2026-12-28: New-site rules and cleanup

Decided by the site owner.

- **This is a new website.** Only the owner's details (names, roles, employers, dates, numbers, links) must stay as they are. The earlier site's wording and layout are no longer a reference, and nothing is compared against it.
- **Removed:** the live-site baselines (`tests/parity/baseline-live`), the live-site comparison in `scripts/parity-github.mjs`, the temporary `/compare/` pages, the design variant notes, and the `motion` dependency that only the comparison page used. `capture-baseline.mjs` now captures the built site only.
- **Added:** `npm run update:snapshot` refreshes the bundled GitHub fallback data from the published stats export (validated before it is written).
- **Dependencies:** `package.json` pins patched `css-what`, `css-select` and `domutils` through `overrides`, so `npm audit` reports 0 vulnerabilities.
- **Case-study diagrams:** removed the redundant `allowfullscreen` attribute on the embedded diagram frames (`allow="fullscreen"` already grants it), which silenced a browser console warning.

## 2026-12-28: Impeccable polish pass

Approved by the site owner in the `/impeccable polish` session.

### Eyebrow labels above headings removed

- **What:** The small mono uppercase label above a page or section heading was deleted. Removed text, by page:
  - Home: "Gurugram, India" (hero), "Selected professional work".
  - Experience: "Professional experience".
  - Skills: "Technical capability".
  - FDE: "Forward-deployed AI engineering".
  - Education: "Education & credentials", "Academic foundation", "Featured achievements", "Google Cloud" (skill badges), "Focused learning", "Learning put into practice".
  - Study resources: "Independent exam preparation", "Two ways to study", "Four certifications", "About the author".
  - Contact: "Work together".
  - GitHub: "Open-source activity".
- **Why:** Impeccable's craft floor bans a kicker above a heading. The headings already say the same thing, so the labels only repeated them.
- **Kept on purpose:** Category and company labels inside cards and rows (for example "Deloitte", "Document AI · Extraction", certification issuer, degree duration). They are data about the item, not a kicker above a heading.
- **Location:** "Gurugram, India" moved to the footer role line ("Production AI Engineer · Gurugram, India"), so the place is still on every page.
- **Baselines moved:** home, experience, skills, fde, education, study-resources, contact, github. The only differences from the previous approved baselines are the removed labels.
- **Code:** the `eyebrow` fields and the education section `label` fields are gone from `src/content/*.json` and the schemas.

### Contact page: duplicate Email row removed

- **What:** The "Email / Send me an email" row under "Choose a channel" is no longer listed. The hero still has the "Email me" button with the address, and the footer links to email.
- **Why:** It repeated the hero's primary action.
- **Baseline moved:** contact. The data stays in `src/content/contact.json` because the footer reads it.

### Contact page: brand icons coloured on hover and focus, and always on touch screens

- **What:** On devices with a pointer, the channel icons stay grey at 75% opacity at rest and show their real colours on hover and keyboard focus. On touch screens (`hover: none`) they always show their real colours.
- **Why:** At rest the grey Signal and Facebook icons read as plain discs. Colour on interaction keeps the page calm (one accent) for pointer users, and touch users, who cannot hover, still get recognisable icons.
- **Baseline moved:** none (visual only).

## Earlier decisions in this rewrite

- Job title everywhere is "Production AI Engineer".
- Google Analytics was dropped.
- Home was restructured proof-first (hero, proof panel, featured professional projects, selected projects, how I work, closing).
- Contact shows the email address next to the "Email me" button; Projects has a "Jump to a case study" list and Expand all / Collapse all.
- GitHub page: one contribution total, a "Snapshot generated <date>" line, year-over-year percentages hidden when the prior year has fewer than 100 contributions, and a short noscript note.
