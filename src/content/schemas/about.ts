import { z } from "astro/zod";
import { illustration } from "./art";

const text = z.string().min(1);
const link = z.strictObject({ label: text, href: text });

export const schema = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),
  hero: z.strictObject({ heading: text, intro: text }),
  areas: z.strictObject({
    heading: text,
    intro: text,
    items: z.array(z.strictObject({ title: text, text, link: link.optional(), art: illustration })).min(1),
  }),
  timeline: z.strictObject({
    heading: text,
    legend: z.strictObject({ work: text, education: text }),
    entries: z
      .array(
        z.strictObject({
          period: text,
          title: text,
          org: text,
          note: text.optional(),
          kind: z.enum(["work", "education"]),
          current: z.boolean().optional(),
        }),
      )
      .min(2),
  }),
  practice: z.strictObject({
    heading: text,
    items: z.array(z.strictObject({ title: text, text })).min(1),
  }),
  closing: z.strictObject({ heading: text, text, links: z.array(link).min(1) }),
});
