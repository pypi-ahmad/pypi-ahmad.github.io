import { useSyncExternalStore, type MouseEvent } from "react";

// The URL is the single source of truth for the view: ?tab=...&year=...&page=... .
// Changes go through the History API so switching views never reloads the page.
const NAVIGATE = "github:navigate";

const subscribe = (listener: () => void) => {
  window.addEventListener("popstate", listener);
  window.addEventListener(NAVIGATE, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(NAVIGATE, listener);
  };
};
const clientSnapshot = () => location.search;
// Server and first client render agree on an empty query (Overview); the real one is applied right after hydration.
const serverSnapshot = () => "";

export const useSearch = (): string => useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);

export function navigate(href: string, replace = false): void {
  history[replace ? "replaceState" : "pushState"](null, "", href);
  window.dispatchEvent(new Event(NAVIGATE));
}

/** Same-page links: plain navigation without JavaScript, History API navigation with it. */
export function onLinkClick(event: MouseEvent<HTMLAnchorElement>): void {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  const link = event.currentTarget;
  if (link.origin !== location.origin) return;
  event.preventDefault();
  navigate(link.pathname + link.search + link.hash);
}
