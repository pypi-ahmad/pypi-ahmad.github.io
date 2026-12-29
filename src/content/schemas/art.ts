import { z } from "astro/zod";

// The spot illustrations drawn by components/art/Illustration.astro.
export const illustration = z.enum([
  "extraction",
  "layout",
  "rag",
  "graph",
  "agent",
  "sql",
  "markdown",
  "grouped",
  "lora",
  "prompt",
  "trace",
  "bars",
  "limits",
  "audio",
  "classify",
  "integrity",
  "browser",
  "entities",
  "detect",
  "deploy",
]);
