"use client";

import CopyButton from "./CopyButton";
import { useOrigin } from "./useOrigin";

/**
 * The shareable pay link for an identity.
 *
 * The origin is read from the browser rather than baked in at build time, so
 * the same page yields a working link on localhost, on a preview deployment
 * and in production without a NEXT_PUBLIC_SITE_URL to keep in sync.
 */
export default function ShareLink({ path }: { path: string }) {
  const origin = useOrigin();
  const url = origin ? `${origin}${path}` : path;

  return (
    <div className="card p-4">
      <p className="text-xs text-mute">Pay link</p>
      <p className="mono mt-1 truncate text-dim" title={url}>
        {url}
      </p>
      <div className="mt-2">
        <CopyButton
          value={url}
          label="Copy link"
          className="btn btn-ghost btn-sm"
        />
      </div>
    </div>
  );
}
