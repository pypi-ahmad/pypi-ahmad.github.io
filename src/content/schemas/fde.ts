import { z } from "astro/zod";
import { illustration } from "./art";
import { flow } from "./flow";

const text = z.string().min(1);
const link = z.strictObject({ label: text, href: text });

export const schema = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),

  heading: text,
  intro: text,
  foundations: z.strictObject({
    heading: text,
    intro: text,
    flow,
    groups: z
      .array(
        z.strictObject({
          id: text,
          heading: text,
          items: z
            .array(z.strictObject({ kind: text, title: text, art: illustration, text, links: z.array(link).min(1) }))
            .min(1),
        }),
      )
      .min(1),
  }),
  learning: z.strictObject({
    heading: text,
    intro: text,
    topics: z.array(text).min(1),
    actions: z.array(link.extend({ kind: z.enum(["primary", "secondary"]) })).min(1),
  }),
});
