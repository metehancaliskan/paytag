import { KIND_SLUG, isKindSlug, normalizeHandle } from "@/lib/identity";
import { badgeSvg } from "@/lib/badge";

export const runtime = "nodejs";

/**
 * The README badge for one handle: /api/badge/gh/torvalds
 *
 * The handle goes through the same normalization as a payment, so the badge
 * can never name an identity that a payment could not be sent to. An invalid
 * one gets a 404 rather than a badge for whatever the URL happened to say.
 *
 * Cached at the edge for a day. GitHub proxies README images through its own
 * cache anyway, and the drawing depends on nothing but the URL.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ kind: string; handle: string }> },
) {
  const { kind, handle } = await params;
  if (!isKindSlug(kind)) return new Response("Unknown platform.", { status: 404 });

  let normalized: string;
  try {
    normalized = normalizeHandle(decodeURIComponent(handle), KIND_SLUG[kind]);
  } catch {
    return new Response("Not a valid handle.", { status: 404 });
  }

  return new Response(badgeSvg(normalized), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      // An SVG is a document. Served from our origin, it must not be able to
      // run anything if somebody opens it directly.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
