import { z } from "astro/zod";
import { GAME_IDS, TABS } from "../../lib/github/params";

const link = z.object({ label: z.string().min(1), href: z.string().min(1) });

export const schema = z.object({
  seo: z.object({ title: z.string().min(1), description: z.string().min(1) }),
  hero: z.object({ heading: z.string(), intro: z.string(), profile: link }),
  // Each tab: its link label, its first heading and a one-sentence answer. They render on the server for every tab,
  // so the heading is on screen before any script runs. `note` is an optional second line under the answer.
  tabs: z
    .array(
      z.object({
        id: z.enum(TABS),
        label: z.string().min(1),
        heading: z.string().min(1),
        answer: z.string().min(1),
        note: z.string().optional(),
      }),
    )
    .length(TABS.length),
  // The three projects shown first on the Projects tab, each with a link to public evidence.
  building: z.object({
    projects: z
      .array(
        z.object({
          name: z.string(),
          repository: z.string(),
          description: z.string(),
          milestone: z.string(),
          evidence: z.url(),
          reviewedAt: z.string(),
        }),
      )
      .min(1),
  }),
  // Repository URLs in the order the portfolio features them; "Featured first" sorting and the badge follow this list.
  featuredRepositories: z.array(z.url()).min(1),
  games: z
    .array(
      z.object({
        id: z.enum(GAME_IDS),
        name: z.string(),
        instructions: z.string(),
        target: z.string(),
        action: z.string().optional(),
      }),
    )
    .length(GAME_IDS.length),
  // Profile README animations (files in the profile repository's `output` branch).
  animations: z.array(z.object({ name: z.string(), file: z.string() })).min(1),
});

export type GitHubContent = z.infer<typeof schema>;
