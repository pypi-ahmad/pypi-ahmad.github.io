import { describe, expect, it } from "vitest";
import { routes } from "../../src/routes";

describe("route table", () => {
  it("starts at Home and has unique, trailing-slash paths", () => {
    expect(routes[0]?.path).toBe("/");
    const paths = routes.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) expect(path).toMatch(/^\/([a-z-]+\/)?$/);
  });
  it("gives every route a label", () => {
    for (const route of routes) expect(route.label.trim()).not.toBe("");
  });
  it("marks exactly the five primary header links; Home is never one of them", () => {
    const primary = routes.filter((r) => r.primary).map((r) => r.label);
    expect(primary).toEqual(["Experience", "Projects", "Skills", "GitHub activity", "Contact"]);
    expect(routes.find((r) => r.path === "/")?.primary).toBe(false);
  });
  it("keeps the four secondary pages under More", () => {
    const more = routes.filter((r) => !r.primary && r.path !== "/").map((r) => r.label);
    expect(more).toEqual(["Forward-deployed engineering", "Education & certifications", "About", "Writing"]);
  });
});
