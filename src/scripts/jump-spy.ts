// Marks the jump chip of the section being read (aria-current="location"), on every page that has chips.
// Works in every browser; the CSS-only :target-current is Chromium-only.
const list = document.querySelector<HTMLElement>(".jump-list");
const links = [...document.querySelectorAll<HTMLAnchorElement>(".jump-list a[href^='#']")];
const targets = links.map((a) => document.getElementById(a.hash.slice(1)));

if (list && links.length && targets.every(Boolean)) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current: HTMLAnchorElement | undefined;
  let frame = 0;

  const update = () => {
    frame = 0;
    // A section is current once the place a chip scrolls it to has reached the sticky header and chip bar.
    const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 8;
    const landing = (t: HTMLElement) => t.getBoundingClientRect().top - parseFloat(getComputedStyle(t).scrollMarginTop);
    const index = targets.findLastIndex((t) => landing(t!) <= line);
    const next = links[index];
    if (next === current) return;
    current?.removeAttribute("aria-current");
    next?.setAttribute("aria-current", "location");
    current = next;
    // A row of chips that scrolls sideways (phones) keeps the current one in view.
    if (next && list.scrollWidth > list.clientWidth) {
      list.scrollTo({
        left: next.offsetLeft - (list.clientWidth - next.offsetWidth) / 2,
        behavior: reduced.matches ? "auto" : "smooth",
      });
    }
  };

  addEventListener("scroll", () => (frame ||= requestAnimationFrame(update)), { passive: true });
  update();
}
