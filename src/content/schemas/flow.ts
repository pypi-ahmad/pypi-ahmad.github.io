import { z } from "astro/zod";

const text = z.string().min(1);

// A "how it works" flow for StageFlow.astro: ordered stages, an optional gate marker and an optional loop caption.
export const flow = z.strictObject({
  title: text,
  stages: z.array(z.strictObject({ label: text, note: text.optional(), gate: z.boolean().optional() })).min(2),
  loop: text.optional(),
});
