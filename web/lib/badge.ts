// The "Pay me on Paytag" README badge.
//
// A maintainer's README is where people who want to pay them already are. The
// badge is an image served per handle, linked to that handle's pay page, so
// every repository that carries one is a way in.
//
// Drawn here rather than borrowed from a badge service: one more third party
// in front of a pay link is one more thing that can go down or change what it
// draws, and the image is two rectangles and two words.

import type { KindSlug } from "./identity";

const LABEL = "Paytag";
const LABEL_BG = "#555";
const MESSAGE_BG = "#12925d"; // --accent in globals.css
const PAD = 6;
/** Average advance of the 11px sans the badge is set in, in pixels. */
const CHAR = 6.5;

function textWidth(s: string): number {
  return Math.ceil(s.length * CHAR);
}

/**
 * Handles are validated before they get here, but the SVG must not depend on
 * it: this is markup assembled from a URL segment.
 */
export function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function badgeMessage(handle: string): string {
  return `pay @${handle}`;
}

/**
 * A flat two-part badge.
 *
 * `textLength` pins each word to the width computed for it, so the box and
 * the text agree whatever font the viewer substitutes. Without it a wider
 * fallback font runs the message off the end of its rectangle.
 */
export function badgeSvg(handle: string): string {
  const message = badgeMessage(handle);
  const lw = textWidth(LABEL) + PAD * 2;
  const mw = textWidth(message) + PAD * 2;
  const w = lw + mw;
  const title = escapeXml(`Pay ${message.slice(4)} on Paytag`);
  const msg = escapeXml(message);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="20" role="img" aria-label="${title}">`,
    `<title>${title}</title>`,
    `<clipPath id="r"><rect width="${w}" height="20" rx="3"/></clipPath>`,
    `<g clip-path="url(#r)">`,
    `<rect width="${lw}" height="20" fill="${LABEL_BG}"/>`,
    `<rect x="${lw}" width="${mw}" height="20" fill="${MESSAGE_BG}"/>`,
    `</g>`,
    `<g fill="#fff" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">`,
    `<text x="${PAD}" y="14" textLength="${textWidth(LABEL)}">${LABEL}</text>`,
    `<text x="${lw + PAD}" y="14" textLength="${textWidth(message)}">${msg}</text>`,
    `</g>`,
    `</svg>`,
  ].join("");
}

export function badgePath(slug: KindSlug, handle: string): string {
  return `/api/badge/${slug}/${handle}`;
}

/** What a maintainer pastes into a README. Absolute URLs: a README has no origin. */
export function badgeMarkdown(origin: string, slug: KindSlug, handle: string): string {
  const base = origin.replace(/\/+$/, "");
  return `[![Pay me on Paytag](${base}${badgePath(slug, handle)})](${base}/p/${slug}/${handle})`;
}
