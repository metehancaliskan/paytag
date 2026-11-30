"use client";

import { useSyncExternalStore } from "react";

// The page origin, read without an effect and without a hydration mismatch:
// React uses the server snapshot ("") while rendering on the server and during
// hydration, then swaps in the client value. Nothing to subscribe to — the
// origin never changes for the life of the document.
const NO_SUBSCRIBE = () => () => {};
const clientOrigin = () => window.location.origin;
const serverOrigin = () => "";

/**
 * The origin links are built against. Read from the browser rather than baked
 * in at build time, so the same page yields a working link on localhost, on a
 * preview deployment and in production without a NEXT_PUBLIC_SITE_URL to keep
 * in sync. Empty until hydration.
 */
export function useOrigin(): string {
  return useSyncExternalStore(NO_SUBSCRIBE, clientOrigin, serverOrigin);
}
