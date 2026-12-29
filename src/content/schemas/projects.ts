import { z } from "astro/zod";
import { illustration } from "./art";
import { flow } from "./flow";

const text = z.string().min(1);
const link = z.strictObject({ label: text, href: text });

const caseStudy = z.strictObject({
  id: text,
  category: text,
  name: text,
  summary: text,
  problem: text,
  built: text,
  flow: flow.optional(),
  art: illustration.optional(),
  decisions: z.array(text).min(1),
  evidence: text,
  /** Heading of the evidence block; "Evidence" when omitted. Set it where the text lists contents, not results. */
  evidenceLabel: text.optional(),
  limits: text,
  stack: z.array(text).min(1),
  install: z
    .strictObject({
      version: text,
      intro: text,
      uvLink: link,
      choose: text.optional(),
      commands: z.array(z.strictObject({ label: text, code: text })).min(1),
    })
    .optional(),
  // Each option is one diagram page under /diagrams/; the first one is shown first.
  diagrams: z
    .array(z.strictObject({ href: text, label: text }))
    .min(1)
    .optional(),
  exploreHeading: text,
  repos: z.array(z.strictObject({ name: text, href: text, description: text.optional() })).min(1),
});

const repoCard = z.strictObject({ category: text, name: text, description: text, href: text });

export const schema = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),
  hero: z.strictObject({ heading: text, intro: text, cta: link }),
  caseStudiesLabel: text,
  // Quick links to the case studies other pages deep-link to, and the labels of the expand/collapse buttons.
  jump: z.strictObject({ label: text, ids: z.array(text).min(1), expandAll: text, collapseAll: text }),
  selected: z.strictObject({ heading: text, items: z.array(caseStudy).min(1) }),
  more: z.strictObject({ heading: text, intro: text, agents: link, items: z.array(caseStudy).min(1) }),
  recent: z.strictObject({ heading: text, items: z.array(repoCard).min(1) }),
});
export type CaseStudy = z.infer<typeof caseStudy>;
export type RepoCard = z.infer<typeof repoCard>;
