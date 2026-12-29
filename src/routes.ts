// Single source of truth for the site's pages. The header, phone menu, footer, sitemap and tests read this table, so
// every list shows the pages in this order: the primary pages first, then the ones that sit under "More".
// `primary` routes sit in the desktop header bar; the rest go under "More". Home is reached by the brand link
// on desktop; the phone menu lists every route.
export interface Route {
  readonly path: string;
  readonly label: string;
  /** Shorter name for the header's "More" button when this page is the current one. */
  readonly short?: string;
  readonly primary: boolean;
}

export const routes: readonly Route[] = [
  { path: "/", label: "Home", primary: false },
  { path: "/experience/", label: "Experience", primary: true },
  { path: "/projects/", label: "Projects", primary: true },
  { path: "/skills/", label: "Skills", primary: true },
  { path: "/github/", label: "GitHub activity", primary: true },
  { path: "/contact/", label: "Contact", primary: true },
  { path: "/fde/", label: "Forward-deployed engineering", primary: false },
  { path: "/education/", label: "Education & certifications", short: "Education", primary: false },
  { path: "/about/", label: "About", primary: false },
  { path: "/writing/", label: "Writing", primary: false },
];
