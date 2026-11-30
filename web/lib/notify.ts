// Telling a recipient that money is waiting for them.
//
// A payment nobody knows about is a payment nobody claims. The sender is the
// only person who knows it exists, so the sender is handed a message ready to
// post where the recipient already is: a post on X, or a comment on GitHub.
// Nothing here sends anything — every function returns a string or a link, and
// the sender decides whether to use it.

import { KIND, kindUrlPrefix, type IdentityKind } from "./identity";

export type Notice = {
  kind: IdentityKind;
  /** Normalized handle, as stored against the identity key. */
  handle: string;
  /** Exact amount, already formatted ("25", "0.5"). */
  amount: string;
  symbol: string;
  /** Absolute URL of the page where the recipient claims. */
  claimUrl: string;
  testnet: boolean;
};

/**
 * Where a recipient goes to claim. The claim page asks them to sign in with
 * the account the money was sent to, so one link serves every handle.
 */
export function claimUrl(origin: string): string {
  return `${origin.replace(/\/+$/, "")}/claim`;
}

/**
 * The money's worth, said once and plainly.
 *
 * On testnet this message goes to a real person about money that is worth
 * nothing. Saying so in the message itself is the difference between a demo
 * and a misleading notification.
 */
function value(n: Notice): string {
  const amount = `${n.amount} ${n.symbol}`;
  return n.testnet ? `${amount} (Stellar testnet, no real value)` : amount;
}

/** How the recipient is addressed: a mention on X, the profile address elsewhere. */
function addressee(n: Notice): string {
  return n.kind === KIND.XUser
    ? `@${n.handle}`
    : `${kindUrlPrefix(n.kind)}${n.handle}`;
}

function platform(n: Notice): string {
  return n.kind === KIND.XUser ? "X" : "GitHub";
}

/**
 * A prepared post on X.
 *
 * The link is passed as `url` rather than inside `text`, so X renders it as a
 * card and counts it at its fixed link length instead of its real one.
 */
export function xPostUrl(n: Notice): string {
  const text =
    `${addressee(n)} I sent you ${value(n)} on Paytag. ` +
    `Sign in with ${platform(n)} to claim it:`;
  const q = new URLSearchParams({ text, url: n.claimUrl });
  return `https://x.com/intent/tweet?${q.toString()}`;
}

/**
 * A comment to paste on GitHub, for a GitHub handle only.
 *
 * GitHub has no link that prefills a comment on an arbitrary thread, so this
 * is text for the clipboard. The @mention is what makes GitHub notify them;
 * an X handle gets no such thing, because the same name on GitHub may belong
 * to somebody else entirely.
 */
export function githubComment(n: Notice): string | null {
  if (n.kind !== KIND.GithubUser) return null;
  return (
    `@${n.handle} I sent you ${value(n)} through Paytag. ` +
    `It waits for you until you sign in with GitHub to claim it: ${n.claimUrl}`
  );
}
