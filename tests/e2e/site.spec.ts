import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { routes } from "../../src/routes";

const setTheme = (page: Page, theme: string) => page.addInitScript((t) => localStorage.setItem("theme", t), theme);

for (const theme of ["light", "dark"]) {
  for (const route of routes) {
    test(`no WCAG 2.2 AA violations: ${route.path} (${theme})`, async ({ page }) => {
      // Reduced motion keeps entrance animations from being measured half-faded.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await setTheme(page, theme);
      await page.goto(route.path);
      await page.locator("main h1").first().waitFor();
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        violations.map(
          (v) =>
            `${v.id}: ${v.nodes
              .slice(0, 3)
              .map((n) => n.target.join(" "))
              .join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }
}

for (const width of [320, 390, 1440]) {
  for (const route of routes) {
    test(`renders cleanly at ${width}px: ${route.path}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route.path);
      await expect(page.locator("main h1").first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
}

test("skip link moves focus to main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("theme toggle switches and remembers the theme", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
});

test("desktop header shows five links and a More menu holding the rest", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/education/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  const primary = routes.filter((r) => r.primary);
  const more = routes.filter((r) => !r.primary && r.path !== "/");
  await expect(nav.getByRole("link")).toHaveCount(primary.length);
  await expect(page.getByRole("banner").getByRole("link", { name: "Ahmad Mujtaba" })).toHaveAttribute("href", "/");

  // On a page that lives under More, the button carries that page's name; elsewhere it reads "More".
  const button = nav.getByRole("button", { name: "Education", exact: true });
  await button.click();
  const menu = page.locator("#more-menu");
  await expect(menu.getByRole("link")).toHaveCount(more.length);
  // aria-current stays correct for a route that lives under More.
  await expect(menu.getByRole("link", { name: "Education" })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await expect(menu).toBeVisible();
  await page.mouse.click(10, 600); // light dismiss
  await expect(menu).toBeHidden();

  await page.goto("/projects/");
  await expect(nav.getByRole("button", { name: "More", exact: true })).toBeVisible();
});

test("primary links mark the current page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.locator('a[aria-current="page"]:visible')).toHaveText("Projects");
});

test("phone menu opens, lists every route and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/fde/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav).toBeHidden();
  await page.getByRole("button", { name: "Toggle navigation menu" }).click();
  await expect(nav.getByRole("link")).toHaveCount(routes.length);
  await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(nav.locator(".nav-more-button")).toBeHidden();
  await expect(nav.locator('a[aria-current="page"]:visible')).toHaveText("Forward-deployed engineering");
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
});

test("phone header keeps Contact one tap away, except on the Contact page itself", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/projects/");
  const contact = page.getByRole("banner").getByRole("link", { name: "Contact" });
  await expect(contact).toBeVisible();
  await contact.click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.getByRole("banner").getByRole("link", { name: "Contact" })).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects/");
  await expect(page.locator(".header-contact")).toBeHidden();
});

test("footer carries the name, role and contact links on every route", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route.path);
    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText("Ahmad Mujtaba");
    await expect(footer).toContainText("Production AI Engineer");
    await expect(footer.locator('a[href^="mailto:"]')).toHaveAttribute("href", /^mailto:/);
    await expect(footer.getByRole("link", { name: "GitHub profile" })).toHaveAttribute("href", /github\.com/);
    await expect(footer.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", /linkedin\.com/);
    await expect(footer.getByRole("link", { name: "Back to top" })).toBeVisible();
    await expect(footer.getByRole("navigation", { name: "Site pages" }).getByRole("link")).toHaveCount(routes.length);
  }
});

test("long pages open with an index whose links all land on a section", async ({ page }) => {
  for (const path of ["/education/", "/skills/"]) {
    await page.goto(path);
    const links = page.getByRole("navigation", { name: "On this page" }).getByRole("link");
    const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    expect(hrefs.length).toBeGreaterThan(3);
    for (const href of hrefs) await expect(page.locator(`main section${href}`)).toHaveCount(1);
  }
});

test("the index marks the section being read and stays under the header", async ({ page }) => {
  await page.goto("/skills/");
  await expect(page.locator(".jump-list [aria-current]")).toHaveCount(0);
  const chip = page.locator('.jump-list a[href="#lifecycle"]');
  await chip.click();
  await expect(chip).toHaveAttribute("aria-current", "location");
  await expect(page.locator(".jump-list [aria-current]")).toHaveCount(1);
  const bar = await page.locator(".page-index").boundingBox();
  const header = await page.locator(".site-header").boundingBox();
  expect(Math.round(bar!.y)).toBe(Math.round(header!.y + header!.height));
});

test("home puts the proof strip right after the hero and keeps its anchors", async ({ page }) => {
  await page.goto("/");
  const order = await page
    .locator("main > section")
    .evaluateAll((sections) =>
      sections.map((s) => s.id || s.className.split(" ")[0] || s.getAttribute("aria-labelledby")),
    );
  expect(order.slice(0, 3)).toEqual(["hero-section", "results", "professional-work"]);
  await expect(page.getByRole("link", { name: "See the results" })).toHaveAttribute("href", "#results");
  await expect(page.locator("#professional-work")).toHaveCount(1);
});

test("content is present with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("main h1")).toContainText("Production AI Engineer");
  await expect(page.getByRole("button", { name: /Switch to/ })).toBeHidden();
  await context.close();
});

test("an experience deep link opens that project's story", async ({ page }) => {
  await page.goto("/experience/#prior-authorization");
  const story = page
    .locator("#prior-authorization")
    .locator("xpath=ancestor::section[contains(@class,'group')]")
    .locator("details");
  await expect(story).toHaveAttribute("open", "");
});

test("contact lists every channel, with messaging and social accounts behind one disclosure", async ({ page }) => {
  await page.goto("/contact/");
  const channels = page.locator("a.channel");
  await expect(channels).toHaveCount(7);
  await expect(page.locator("main details a.channel")).toHaveCount(5);
  await expect(page.locator("main details")).not.toHaveAttribute("open", "");
});

test("the 404 page offers a way back to every page", async ({ page }) => {
  await page.goto("/nope-404-test/");
  await expect(page.getByRole("navigation", { name: "Pages on this site" }).getByRole("link")).toHaveCount(
    routes.length - 1,
  );
});

test("GitHub data that cannot load shows a retry that recovers once the data is back", async ({ page }) => {
  let down = true;
  await page.route(/raw\.githubusercontent\.com/, (route) => (down ? route.abort() : route.continue()));
  await page.route("**/data/github.json", (route) =>
    down ? route.fulfill({ status: 500, body: "x" }) : route.continue(),
  );
  await page.goto("/github/");
  const retry = page.getByRole("button", { name: "Retry GitHub data" });
  await expect(retry).toBeVisible();
  await expect(page.getByRole("link", { name: "View GitHub profile" }).last()).toBeVisible();
  down = false;
  await retry.click();
  await expect(retry).toBeHidden();
  await expect(page.getByRole("heading", { name: "GitHub activity snapshot" })).toBeVisible();
});

test("a long unbroken word wraps inside its box instead of widening the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const path of ["/", "/experience/", "/skills/", "/contact/"]) {
    await page.goto(path);
    await page.evaluate(() => {
      const word = "Supercalifragilisticexpialidocious".repeat(4);
      document.querySelectorAll("main :is(h2, h3, p, li, dd, a, strong, span):not(:has(*))").forEach((el, i) => {
        if (i % 5 === 0 && !el.closest(".jump-list")) el.textContent = word;
      });
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("in forced-colours mode the current index chip and the primary button still stand out", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/skills/");
  await page.locator('.jump-list a[href="#lifecycle"]').click();
  const current = page.locator('.jump-list a[aria-current="location"]');
  await expect(current).toHaveCount(1);
  const fill = (locator: typeof current) => locator.evaluate((el) => getComputedStyle(el).backgroundColor);
  const other = page.locator('.jump-list a:not([aria-current="location"])').first();
  // The chip's colour eases in over 150 ms, so wait for it rather than read it mid-transition.
  const idle = await fill(other);
  await expect.poll(() => fill(current)).not.toBe(idle);
  await page.goto("/");
  const primary = page.locator("main .btn-primary").first();
  const secondary = page.locator("main .btn-secondary").first();
  expect(await fill(primary)).not.toBe(await fill(secondary));
});

test("while GitHub data loads, the Overview shows its placeholders and no separate loading card", async ({ page }) => {
  await page.route(/raw\.githubusercontent\.com/, () => {}); // never answers
  await page.route("**/data/github.json", () => {});
  await page.goto("/github/");
  await expect(page.locator(".gh-overview")).toBeAttached();
  // A card that disappears when the data lands pushes the content below it up (a layout shift).
  await expect(page.locator(".gh-prestatus")).toBeHidden();
});

const posts = (JSON.parse(readFileSync("src/content/writing.json", "utf8")).writing.posts as { slug: string }[]).map(
  (p) => `/writing/${p.slug}/`,
);

for (const path of posts) {
  test(`write-up has no WCAG 2.2 AA violations and no overflow: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.locator("main h1")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}

// The drawings are decoration: they must never sit on top of the words, at any width where they show.
for (const width of [1200, 1440, 1920]) {
  for (const path of [...routes.map((r) => r.path), ...posts].filter((p) => p !== "/github/")) {
    test(`hero art stays clear of the text at ${width}px: ${path}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const hits = await page.evaluate(() => {
        const found: string[] = [];
        for (const art of document.querySelectorAll<SVGElement>(".art-hero")) {
          if (getComputedStyle(art).display === "none") continue;
          const a = art.getBoundingClientRect();
          for (const el of document.querySelectorAll(".hero-section :is(h1, p, a, li)")) {
            if (art.contains(el)) continue;
            const range = document.createRange();
            range.selectNodeContents(el);
            for (const r of range.getClientRects())
              if (r.width > 1 && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top)
                found.push((el.textContent ?? "").slice(0, 30));
          }
        }
        return found;
      });
      expect(hits).toEqual([]);
    });
  }
}

test("with reduced motion the drawings show fully and nothing animates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  expect(running).toBe(0);
  expect(
    await page
      .locator(".art-flow .link")
      .first()
      .evaluate((el) => getComputedStyle(el).opacity),
  ).toBe("1");
});

// Chrome silently drops `animation: ... view()` once the CSS minifier folds the timeline into the shorthand, so the
// entrances never run and nothing else notices. Read the computed styles to prove they are live.
test("scroll-driven entrances are running, and never leave a card part transparent", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const proof = await page
    .locator(".proof-item")
    .first()
    .evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.animationName, s.animationTimeline];
    });
  expect(proof).toEqual(["settle", "view()"]);
  await page.goto("/education/");
  const reveal = await page
    .locator(".reveal")
    .first()
    .evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.animationName, s.animationTimeline];
    });
  expect(reveal).toEqual(["rise", "view()"]);
});

for (const route of routes) {
  test(`with motion on, text keeps its contrast while resting: ${route.path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route.path);
    await page.locator("main h1").first().waitFor();
    const faded = await page.evaluate(
      () =>
        [...document.querySelectorAll(".reveal, .proof-item")].filter((el) => +getComputedStyle(el).opacity < 1).length,
    );
    expect(faded, "cards or tiles partly transparent at rest").toBe(0);
    const { violations } = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    expect(violations.map((v) => v.nodes.map((n) => n.target.join(" ")).join(" | "))).toEqual([]);
  });
}

test("at 200% text size the header wraps instead of leaving the screen", async ({ page }) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `header overflow at ${width}px`).toBeLessThanOrEqual(0);
    const toggle = await page.locator("[data-theme-toggle]").boundingBox();
    expect(toggle && toggle.x >= 0 && toggle.x + toggle.width <= width, `theme toggle on screen at ${width}px`).toBe(
      true,
    );
  }
});
