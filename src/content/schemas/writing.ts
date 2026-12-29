import { z } from "astro/zod";
import { illustration } from "./art";
import { flow } from "./flow";

const text = z.string().min(1);

export const schema = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),
  hero: z.strictObject({ heading: text, intro: text }),
  backLabel: text,
  hireLinkLabel: text,
  posts: z
    .array(
      z.strictObject({
        slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
        title: text,
        summary: text,
        description: text,
        // An optional "how it works" flow, shown after the first section.
        flow: flow.optional(),
        art: illustration,
        sections: z
          .array(
            z
              .strictObject({
                heading: text.optional(),
                paragraphs: z.array(text).min(1).optional(),
                items: z.array(text).min(1).optional(),
              })
              .refine(
                (s) => s.paragraphs !== undefined || s.items !== undefined,
                "a section needs paragraphs or items",
              ),
          )
          .min(1),
        // One closing line that says what the note is useful for, followed by a link to Contact.
        hire: text,
      }),
    )
    .min(1),
});
