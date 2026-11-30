"use client";

import CopyButton from "./CopyButton";
import { useOrigin } from "./useOrigin";
import { IS_TESTNET } from "@/lib/config";
import { claimUrl, githubComment, xPostUrl } from "@/lib/notify";
import type { IdentityKind } from "@/lib/identity";

/**
 * "Let them know", on the receipt.
 *
 * The recipient learns about the money from nobody but the sender, so this is
 * offered at the one moment the sender is still here: right after paying. Both
 * options leave the decision with the sender — X opens a prepared post they can
 * edit or discard, and the GitHub comment is copied, not posted.
 */
export default function NotifyRecipient({
  kind,
  handle,
  amount,
  symbol,
}: {
  kind: IdentityKind;
  handle: string;
  /** Exact amount, as fromUnits renders it. */
  amount: string;
  symbol: string;
}) {
  const origin = useOrigin();
  // Before hydration there is no origin to build a link from, and a relative
  // claim link inside a post on X would point at x.com.
  if (!origin) return null;

  const notice = {
    kind,
    handle,
    amount,
    symbol,
    claimUrl: claimUrl(origin),
    testnet: IS_TESTNET,
  };
  const comment = githubComment(notice);

  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="text-sm font-semibold">Let them know</p>
      <p className="mt-1 text-sm text-dim">
        They will not see this unless someone tells them.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <a
          className="btn btn-primary btn-sm"
          href={xPostUrl(notice)}
          target="_blank"
          rel="noreferrer"
        >
          Post on X
        </a>
        {comment && (
          <CopyButton
            value={comment}
            label="Copy a GitHub comment"
            className="btn btn-ghost btn-sm"
          />
        )}
      </div>
      {comment && (
        <p className="mt-2 text-xs text-mute">
          Paste it on an issue or pull request of theirs. The @mention is what
          makes GitHub notify them.
        </p>
      )}
    </div>
  );
}
