import { describe, expect, it } from "vitest";
import { KIND } from "./identity";
import { claimUrl, githubComment, xPostUrl, type Notice } from "./notify";

/**
 * The notification is text a sender posts in public, about money, to a real
 * person. What must hold: it names the right account, it carries the claim
 * link, and on testnet it says the money is not real.
 */

const gh: Notice = {
  kind: KIND.GithubUser,
  handle: "torvalds",
  amount: "25",
  symbol: "XLM",
  claimUrl: "https://paytag.example/claim",
  testnet: true,
};
const x: Notice = { ...gh, kind: KIND.XUser, handle: "someone" };

function postText(url: string) {
  const u = new URL(url);
  return { host: u.host, path: u.pathname, text: u.searchParams.get("text"), link: u.searchParams.get("url") };
}

describe("claimUrl", () => {
  it("points at the claim page", () => {
    expect(claimUrl("https://paytag.example")).toBe("https://paytag.example/claim");
  });

  it("does not double a trailing slash", () => {
    expect(claimUrl("https://paytag.example/")).toBe("https://paytag.example/claim");
  });
});

describe("xPostUrl", () => {
  it("is an X compose link carrying the claim page as its url", () => {
    const p = postText(xPostUrl(x));
    expect(p.host).toBe("x.com");
    expect(p.path).toBe("/intent/tweet");
    expect(p.link).toBe("https://paytag.example/claim");
  });

  it("mentions an X handle", () => {
    expect(postText(xPostUrl(x)).text).toMatch(/^@someone /);
  });

  it("names a GitHub handle by its profile address, never as an X mention", () => {
    const text = postText(xPostUrl(gh)).text!;
    expect(text).toMatch(/^github\.com\/torvalds /);
    expect(text).not.toContain("@torvalds");
    expect(text).toContain("Sign in with GitHub");
  });

  it("says the money is not real on testnet", () => {
    expect(postText(xPostUrl(x)).text).toContain("no real value");
  });

  it("does not say so on mainnet", () => {
    expect(postText(xPostUrl({ ...x, testnet: false })).text).not.toContain("testnet");
  });

  it("carries the amount and the asset", () => {
    expect(postText(xPostUrl(x)).text).toContain("25 XLM");
  });
});

describe("githubComment", () => {
  it("mentions the GitHub handle and carries the claim link", () => {
    const c = githubComment(gh)!;
    expect(c).toMatch(/^@torvalds /);
    expect(c).toContain("https://paytag.example/claim");
    expect(c).toContain("no real value");
  });

  it("is not offered for an X handle", () => {
    expect(githubComment(x)).toBeNull();
  });
});
