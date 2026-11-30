import { describe, expect, it } from "vitest";
import { GET } from "./route";

/**
 * The badge route answers for any URL anyone types into a README. What must
 * hold: it serves an image only for a handle a payment could be sent to, and
 * the image it serves cannot run anything.
 */

function call(kind: string, handle: string) {
  return GET(new Request(`https://paytag.example/api/badge/${kind}/${handle}`), {
    params: Promise.resolve({ kind, handle }),
  });
}

describe("GET /api/badge/[kind]/[handle]", () => {
  it("serves an SVG for a valid GitHub handle", async () => {
    const res = await call("gh", "torvalds");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/svg+xml; charset=utf-8");
    expect(await res.text()).toContain("pay @torvalds");
  });

  it("serves one for an X handle", async () => {
    const res = await call("x", "someone");
    expect(res.status).toBe(200);
  });

  it("names the normalized handle, the one a payment would use", async () => {
    const res = await call("gh", "Torvalds");
    expect(await res.text()).toContain("pay @torvalds");
  });

  it("refuses an unknown platform", async () => {
    expect((await call("gitlab", "torvalds")).status).toBe(404);
  });

  it("refuses a handle no payment could be sent to", async () => {
    expect((await call("gh", "not%20a%20handle")).status).toBe(404);
    expect((await call("gh", "%3Cscript%3E")).status).toBe(404);
  });

  it("is served so that it cannot run script if opened directly", async () => {
    const res = await call("gh", "torvalds");
    expect(res.headers.get("Content-Security-Policy")).toContain("default-src 'none'");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });
});
