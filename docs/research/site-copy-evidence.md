# Site copy against primary evidence

Written 2026-12-29. Scope: the words on the site (not visual design). Audience: recruiters first, engineers second, clients third.
Tags: **[PRIMARY]** the organization that ran or owns the work; **[SECONDARY]** a summary by someone else (none are relied on below).

## Verdict

The copy is in good shape and needs no rewrite. The evidence supports the style already in use (short, objective, specific, no hype). It supports three small changes that are already made (spelling out abbreviations, glossing healthcare terms, front-loading the Experience headline) and a few more worth making (a visible email address, distinct link text, expanding the remaining abbreviations). It gives no support either way for two of the five applied fixes. The evidence on hiring behavior is thin: there is no primary study of how recruiters read portfolios.

## What the primary evidence says

### Promotional language hurts; objective, concise, scannable text helps

- Morkes and Nielsen, "Concise, SCANNABLE, and Objective: How to Write for the Web" (1997). Three studies, 81 users in total (11, 19 and 51). In the third study, five versions of the same site were compared. Promotional copy scored worst on nearly every measure. Concise text improved usability by 58%, scannable by 47% and objective by 27%; all three combined gave 124%. [PRIMARY] https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/
- Nielsen, "How Users Read on the Web" (1997). "79 percent of our test users always scanned any new page"; the article gives no overall sample size. Users detested "marketese" and did worse with it. [PRIMARY] https://www.nngroup.com/articles/how-users-read-on-the-web/
- Caveat: both studies are from 1997. NN/g still publishes the same guidance, but the experiments themselves are old.

### Plain language is for experts too

- Loranger, "Plain Language Is for Everyone, Even Experts" (2017). Refers to an earlier study with domain experts; the page states no sample size. Recommends sentences of 15 to 20 words or fewer, a reading level around grades 10 to 12 for expert audiences, and removing redundancy and meaningless generalities. [PRIMARY] https://www.nngroup.com/articles/plain-language-experts/
- Digital.gov (US General Services Administration), plain language guide: "write for your audience", one idea per sentence, define a word where you use it. No date shown. [PRIMARY] https://digital.gov/guides/plain-language
- GOV.UK writing guidelines: split sentences over 25 words; explain specialist terms the first time they are used. [PRIMARY] https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/

### Abbreviations and jargon for a mixed audience

- Moran, "Technical jargon" (NN/g, 2023). Ask whether most readers know the term and whether it matters. If it matters but is not widely known, give the plain wording and the technical term together. Spell out an acronym at first use with the short form in parentheses. Warning: explaining basics to experts can make them feel the page was not written for them. No sample size stated. [PRIMARY] https://www.nngroup.com/articles/technical-jargon/
- GOV.UK A to Z: "The first time you use an abbreviation on a page, explain it in full." Well-known ones need no explanation. [PRIMARY] https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/
- Google developer style guide: spell out on first reference when the audience may not know it; AI, API, HTML, PDF and URL need no spelling out; write "10 times faster", not "10x faster"; do not use "i.e." or "e.g."; avoid "simply", "easy", "quickly". [PRIMARY] https://developers.google.com/style/abbreviations and https://developers.google.com/style/tone

### Numbers

- Nielsen, "Show Numbers as Numerals" (2007, eye-tracking, no sample size on the page). Digits catch the scanning eye; exact numbers add credibility. [PRIMARY] https://www.nngroup.com/articles/web-writing-show-numbers-as-numerals/

### Scanning, headings and links

- Pernice, "F-Shaped Pattern of Reading on the Web" (2017, reviewed 2026): put the most important points in the first two paragraphs; start headings with the words that carry information; make link text descriptive, not generic. [PRIMARY] https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- Nielsen, "First 2 Words" (2009). 80 participants, 20 truncated links. Users see about two words of a list item; plain, specific, front-loaded wording won. Sample skewed young and college-educated. [PRIMARY] https://www.nngroup.com/articles/first-2-words-a-signal-for-scanning/

### Credibility of a personal site

- Fogg, "Stanford Guidelines for Web Credibility" (Stanford Persuasive Technology Lab, updated 2002, "based on three years of research that included over 4,500 people"; I did not open the underlying papers). Show that real people are behind the site; make information easy to verify with references; make it easy to contact you (email, phone, address); use restraint with promotional content. [PRIMARY, but a 2002 summary of the authors' earlier studies] http://credibility.stanford.edu/guidelines/index.html

## Where the evidence is thin or missing

| Question                                                      | Result                                                                                                                                                                                                                                       |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How recruiters and hiring managers read portfolios            | **No primary study found.** I did not locate first-party research from LinkedIn, Greenhouse or Lever (not searched in depth). The Stack Overflow Developer Survey 2026 (30,903 responses) has nothing on hiring or portfolios.               |
| TheLadders resume eye-tracking study (the "6 seconds" figure) | The copy I tried returned HTTP 404, and it was a university mirror, not TheLadders. I cannot give the sample size or what it measured, so I do not rely on it. It concerned resumes, not portfolios.                                         |
| First person ("I") vs third person on a personal site         | **No primary source found.** Google's guide says to address the reader as "you" but says nothing on first-person author copy. The Stanford guidelines favor showing real people, which is consistent with first person but does not test it. |
| Repeating the same claim across pages                         | **No primary study.** The only relevant rule is Microsoft's "use one term consistently to represent one concept" and NN/g's advice to remove redundancy within a text.                                                                       |
| ISO 24495-1 (plain language)                                  | The ISO page returned HTTP 403. Not read.                                                                                                                                                                                                    |

## Site copy against the evidence

Measured on the source (8,723 words): average sentence 9.8 words, none over 31; Flesch-Kincaid about grade 11; no em dashes; five buzzword hits (showcase x3, end-to-end x2).

| Finding                                                                                         | Evidence                                                                             | Verdict                                                                                                |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Short sentences, plain verbs                                                                    | NN/g, GOV.UK, Digital.gov all point to 15 to 25 words or fewer                       | Site meets it                                                                                          |
| Reading level about grade 11                                                                    | NN/g: grades 10 to 12 for expert audiences                                           | Within range; the level comes from technical terms                                                     |
| No hype, exact numbers, scope beside each number                                                | NN/g 1997 (objective copy), NN/g 2007 (numerals), Stanford (restraint, verification) | Site meets it; keep                                                                                    |
| "Showcase" x3 and "end-to-end" x2                                                               | Google and GOV.UK say avoid buzzwords                                                | Weak: low count, low impact. Optional cleanup                                                          |
| "9.7x" (Experience)                                                                             | Google prefers "10 times faster" over "10x"                                          | Optional; NN/g says numerals are fine and the Google rule is for documentation                         |
| Email address not shown as text on Home                                                         | Stanford guideline 5: make it easy to contact you                                    | Supported: show the address as the link label                                                          |
| Same link text "Read case study" four times                                                     | NN/g: descriptive link text, front-loaded words                                      | Supported: make each link name its project                                                             |
| Unexpanded terms still present: "CLU", "RPA-ready", "PHI-aware", "RAG", "LLM extraction", "NLP" | NN/g jargon, GOV.UK, Google: spell out at first use unless the audience knows it     | Supported for CLU, RPA, PHI; judgment for RAG, LLM, NLP (engineers know them; many recruiters may not) |
| Availability stated only at the bottom of Home                                                  | NN/g F-pattern: most important points first                                          | Supported by principle; no study of portfolios                                                         |

## Verdict on the five applied fixes

| Fix                                                                                                                                | Evidence                                                                         | Verdict                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| (a) Experience headline now "Healthcare document AI at Deloitte, warranty machine learning at Cognizant." and a two-sentence intro | NN/g first-words and F-pattern: front-load meaning; avoid vague generalities     | **Supported** (principle level)                                    |
| (b) Working-style claim kept on Home only                                                                                          | No primary evidence on cross-page repetition                                     | **Neutral.** Harmless; justified by editing judgment, not research |
| (c) "Prior authorization" glossed on Home                                                                                          | NN/g jargon: important but not widely known, so give plain wording with the term | **Supported**                                                      |
| (d) CU, NPI and EIN spelled out                                                                                                    | NN/g, GOV.UK, Google: spell out at first use                                     | **Supported**                                                      |
| (e) Contact GitHub line starts with a verb                                                                                         | Microsoft: one consistent pattern for one kind of thing                          | **Neutral.** Consistency only                                      |

## Anything further (not applied)

1. Home `professional.items[2].contribution` ("CLU calls stayed in FastAPI..."): write "Conversational Language Understanding (CLU)" or rephrase as an outcome.
2. Experience: expand or rephrase "RPA-ready" and "PHI-aware" at first use.
3. Home closing call to action and footer: print the email address as the link label.
4. Home and Projects: give each "Read case study" link a distinct accessible name.
5. Optional: replace "showcase" (3 places) and one or both "end-to-end" with plainer wording.

## Sources

NN/g articles listed above (nngroup.com); Stanford Web Credibility Project (credibility.stanford.edu); Digital.gov plain language guide; GOV.UK writing guidelines and A to Z style guide; Google developer documentation style guide (abbreviations, tone, person); Microsoft Writing Style Guide, "Use simple words, concise sentences" (learn.microsoft.com, updated 2026-10-15); Stack Overflow Developer Survey 2026 (survey.stackoverflow.co/2026).
