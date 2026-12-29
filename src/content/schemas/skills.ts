import { z } from "astro/zod";

const text = z.string().min(1);
const link = z.strictObject({ label: text, href: text });
const head = { heading: text, intro: text };

export const schema = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),
  hero: z.strictObject({ heading: text, intro: text }),
  capabilities: z.strictObject({
    ...head,
    items: z.array(z.strictObject({ title: text, text })).min(1),
  }),
  tools: z.strictObject({
    ...head,
    groups: z
      .array(
        z.strictObject({
          title: text,
          description: text,
          examples: z.array(z.strictObject({ ...link.shape, tools: z.array(text).min(1), text })).min(1),
        }),
      )
      .min(1),
  }),
  layers: z.strictObject({
    ...head,
    items: z.array(z.strictObject({ title: text, text, tools: z.array(text).min(1) })).min(1),
  }),
  evidence: z.strictObject({
    ...head,
    outcomes: z.array(z.strictObject({ value: text, title: text, text })).min(1),
    projects: z.array(z.strictObject({ category: text, name: text, text, href: text })).min(1),
  }),
  lifecycle: z.strictObject({
    ...head,
    stages: z.array(text).min(1),
    practices: z.strictObject({
      heading: text,
      items: z.array(z.strictObject({ title: text, text, example: link.optional() })).min(1),
    }),
  }),
  exploring: z.strictObject({
    ...head,
    areas: z.array(z.strictObject({ title: text, items: z.array(text).min(1) })).min(1),
  }),
  closing: z.strictObject({ heading: text, text, links: z.array(link).min(1) }),
});
