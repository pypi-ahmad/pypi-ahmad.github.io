// Runs inside the browser (page.evaluate): reads one page into comparable data.
// Self-contained on purpose: Playwright serialises the function body.
export function extractPage() {
  const main = document.querySelector("main");
  const meta = (selector, attr) => document.querySelector(selector)?.getAttribute(attr) ?? null;
  const clean = (el) => el.innerText.replace(/\s+/g, " ").trim();
  const blocks = [];
  const walk = (node) => {
    for (const el of node.children) {
      const tag = el.tagName.toLowerCase();
      if (/^h[1-6]$/.test(tag) || ["p", "li", "button", "summary"].includes(tag)) {
        const text = clean(el);
        if (text)
          blocks.push({ tag, text, links: [...el.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")) });
      } else if (tag === "a" && !el.closest("p,li,h1,h2,h3,h4,h5,h6")) {
        const text = clean(el);
        if (text) blocks.push({ tag, text, href: el.getAttribute("href") });
      } else if (tag === "img") {
        blocks.push({ tag, alt: el.getAttribute("alt"), src: el.getAttribute("src") });
      } else walk(el);
    }
  };
  walk(main);
  return {
    title: document.title,
    description: meta('meta[name="description"]', "content"),
    canonical: meta('link[rel="canonical"]', "href"),
    lang: document.documentElement.lang,
    text: main.innerText
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
    blocks,
  };
}
