import { z } from "astro/zod";
import { illustration } from "./art";
import { flow } from "./flow";

const text = z.string().min(1);

// One titled part of a story: a paragraph or a bullet list, never both.
const block = z
  .strictObject({ heading: text, text: text.optional(), items: z.array(text).min(1).optional() })
  .refine((b) => (b.text === undefined) !== (b.items === undefined), "a block needs exactly one of text or items");

const result = z.strictObject({ value: text, label: text, note: text });

const group = z.strictObject({
  id: text,
  title: text,
  summary: text,
  flow: flow.optional(),
  art: illustration.optional(),
  results: z.array(result).min(1).optional(),
  story: z.array(block).min(1),
  grid: z.array(block).min(1).optional(),
});

const role = z.strictObject({
  title: text,
  company: z.strictObject({
    name: text,
    href: text,
    logo: z.strictObject({ src: text, alt: text }),
  }),
  period: text,
  location: text,
  art: illustration.optional(),
  // A role either has project groups (with a scope note) or a short bullet list.
  groups: z.array(group).min(1).optional(),
  scopeNote: text.optional(),
  bullets: z.array(text).min(1).optional(),
});

export const schema = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),
  hero: z.strictObject({ heading: text, intro: text }),
  timeline: z.strictObject({ heading: text }),
  roles: z.strictObject({ heading: text, intro: text, items: z.array(role).min(1) }),
  career: z.strictObject({
    heading: text,
    intro: text,
    steps: z.array(z.strictObject({ period: text, title: text, text })).min(1),
  }),
});
export type Role = z.infer<typeof role>;
export type Group = z.infer<typeof group>;
export type Block = z.infer<typeof block>;
