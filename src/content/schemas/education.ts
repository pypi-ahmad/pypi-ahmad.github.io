import { z } from "astro/zod";

const text = z.string().min(1);
const link = z.strictObject({ label: text, href: text });

const certificate = z.strictObject({
  issuer: text,
  title: text,
  date: text.optional(),
  summary: text.optional(),
  // `label` names the list for assistive tech; `heading` is an optional visible caption.
  highlights: z.strictObject({ label: text, heading: text.optional(), items: z.array(text).min(1) }).optional(),
  badge: text.optional(),
  partOf: text.optional(), // a course inside a specialization: listed, but not counted as a separate credential
  verifyHref: text.optional(), // some issuers give a PDF only
  pdfHref: text,
});

const section = {
  id: text,
  heading: text,
  intro: text,
};

export const schema = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),
  hero: z.strictObject({ heading: text, intro: text }),
  degrees: z.strictObject({
    ...section,
    items: z
      .array(
        z.strictObject({
          logo: text,
          duration: text,
          title: text,
          institution: text,
          coursework: text,
          href: text,
        }),
      )
      .min(1),
  }),
  professional: z.strictObject({ ...section, items: z.array(certificate).min(1) }),
  skillBadges: z.strictObject({ ...section, items: z.array(certificate).min(1) }),
  courses: z.strictObject({
    ...section,
    groups: z.array(z.strictObject({ id: text, title: text, items: z.array(certificate).min(1) })).min(1),
  }),
  bridge: z.strictObject({ heading: text, text, cta: link }),
});
