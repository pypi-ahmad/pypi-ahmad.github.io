import { z } from "astro/zod";

const text = z.string().min(1);

export const schema = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),

  heading: text,
  intro: text,
  notice: z.strictObject({ lead: text, text, linkLabel: text }),
  actions: z.array(z.strictObject({ label: text, href: text, kind: z.enum(["primary", "secondary"]) })).min(1),
  workWithMe: z.strictObject({
    heading: text,
    intro: text,
    items: z.array(z.strictObject({ title: text, text })).min(1),
    start: text,
  }),
  channelsHeading: text,
  channels: z
    .array(
      z.strictObject({
        name: text,
        text,
        href: text,
        // "email" is an inline icon; the others are /contacts-icons/<icon>.png
        icon: z.enum(["email", "linkedin", "github", "signal", "telegram", "twitter", "instagram", "facebook"]),
      }),
    )
    .min(1),
});
