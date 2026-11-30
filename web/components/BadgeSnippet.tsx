"use client";

import CopyButton from "./CopyButton";
import { useOrigin } from "./useOrigin";
import { badgeMarkdown, badgePath } from "@/lib/badge";
import type { KindSlug } from "@/lib/identity";

/**
 * The README badge for this handle: what it looks like, and the line to paste.
 *
 * Shown on every pay page, not only to the owner. The badge links here and
 * names nobody but this handle, so a stranger copying it can only advertise
 * the person whose page they are on.
 */
export default function BadgeSnippet({
  slug,
  handle,
}: {
  slug: KindSlug;
  handle: string;
}) {
  const origin = useOrigin();
  // A README has no origin of its own; a snippet with relative URLs would
  // render as a broken image on GitHub. Nothing until the origin is known.
  if (!origin) return null;

  const markdown = badgeMarkdown(origin, slug, handle);

  return (
    <div className="card p-4">
      <p className="text-xs text-mute">README badge</p>
      {/* A plain img: this is our own SVG at a known size, and it is exactly
          what GitHub will show, which is the point of the preview. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="mt-2"
        src={badgePath(slug, handle)}
        alt={`Pay @${handle} on Paytag`}
        height={20}
      />
      <p className="mono mt-2 truncate text-dim" title={markdown}>
        {markdown}
      </p>
      <div className="mt-2">
        <CopyButton
          value={markdown}
          label="Copy markdown"
          className="btn btn-ghost btn-sm"
        />
      </div>
    </div>
  );
}
