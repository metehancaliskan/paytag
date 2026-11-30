import { describe, expect, it } from "vitest";
import { badgeMarkdown, badgePath, badgeSvg, escapeXml } from "./badge";

/**
 * The badge is markup built from a URL segment and embedded in other people's
 * READMEs. What must hold: it is well-formed SVG, it cannot be broken out of,
 * and the snippet links to the right page.
 */

describe("badgeSvg", () => {
  it("is an svg that names the handle", () => {
    const svg = badgeSvg("torvalds");
    expect(svg.startsWith("<svg ")).toBe(true);
    expect(svg.endsWith("</svg>")).toBe(true);
    expect(svg).toContain(">pay @torvalds</text>");
    expect(svg).toContain('aria-label="Pay @torvalds on Paytag"');
  });

  it("grows with the handle, so a long name stays inside its box", () => {
    const width = (s: string) => Number(/width="(\d+)"/.exec(s)![1]);
    expect(width(badgeSvg("a-very-long-github-username"))).toBeGreaterThan(width(badgeSvg("ab")));
  });

  it("escapes anything that would end the markup", () => {
    const svg = badgeSvg(`x"><script>alert(1)</script>`);
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;");
  });
});

describe("escapeXml", () => {
  it("escapes the five XML specials", () => {
    expect(escapeXml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&apos;");
  });
});

describe("badgeMarkdown", () => {
  it("is an image linking to the pay page, with absolute URLs", () => {
    expect(badgeMarkdown("https://paytag.example", "gh", "torvalds")).toBe(
      "[![Pay me on Paytag](https://paytag.example/api/badge/gh/torvalds)](https://paytag.example/p/gh/torvalds)",
    );
  });

  it("does not double a trailing slash on the origin", () => {
    expect(badgeMarkdown("https://paytag.example/", "x", "someone")).toContain(
      "https://paytag.example/api/badge/x/someone",
    );
  });

  it("uses the same path the route serves", () => {
    expect(badgePath("gh", "torvalds")).toBe("/api/badge/gh/torvalds");
  });
});
