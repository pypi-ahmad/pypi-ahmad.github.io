import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";
import { schema as about } from "./content/schemas/about";
import { schema as contact } from "./content/schemas/contact";
import { schema as education } from "./content/schemas/education";
import { schema as experience } from "./content/schemas/experience";
import { schema as fde } from "./content/schemas/fde";
import { schema as github } from "./content/schemas/github";
import { schema as projects } from "./content/schemas/projects";
import { schema as skills } from "./content/schemas/skills";
import { schema as writing } from "./content/schemas/writing";

const link = z.object({ label: z.string().min(1), href: z.string().min(1) });
const action = link.extend({ kind: z.enum(["primary", "secondary"]) });

// One entry per page, keyed by id. A missing or misspelled field fails the build.
const pages = defineCollection({
  loader: file("src/content/home.json"),
  schema: z.object({
    seo: z.object({ title: z.string().min(1), description: z.string().min(1) }),
    hero: z.object({
      headline: z.string(),
      intro: z.string(),
      availability: z.string(),
      credentials: z.object({ text: z.string(), link }),
      actions: z.array(action).min(1),
    }),
    proof: z.object({
      heading: z.string(),
      metrics: z.array(z.object({ value: z.string(), label: z.string(), detail: z.string(), href: z.string() })).min(1),
      note: z.string(),
    }),
    selected: z.object({
      heading: z.string(),
      intro: z.string(),
      items: z
        .array(
          z.object({
            category: z.string(),
            name: z.string(),
            summary: z.string(),
            href: z.string(),
          }),
        )
        .min(1),
      cta: link,
    }),
    professional: z.object({
      heading: z.string(),
      intro: z.string(),
      cta: link,
      items: z
        .array(
          z.object({
            company: z.string(),
            role: z.string(),
            period: z.string(),
            title: z.string(),
            summary: z.string(),
            contribution: z.string(),
            href: z.string(),
          }),
        )
        .min(1),
    }),
    areas: z.object({ heading: z.string() }),
    practice: z.object({
      heading: z.string(),
      intro: z.string(),
      cta: link,
    }),
    closing: z.object({ heading: z.string(), text: z.string(), cta: link }),
  }),
});

// One collection per route; each reads src/content/<route>.json, keyed by the same id.
const route = <T extends z.ZodType>(name: string, schema: T) =>
  defineCollection({ loader: file(`src/content/${name}.json`), schema });

export const collections = {
  pages,
  about: route("about", about),
  contact: route("contact", contact),
  education: route("education", education),
  experience: route("experience", experience),
  fde: route("fde", fde),
  github: route("github", github),
  projects: route("projects", projects),
  skills: route("skills", skills),
  writing: route("writing", writing),
};
