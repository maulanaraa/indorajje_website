"use client";

import { useSyncExternalStore } from "react";
import { hasAuthToken } from "@/lib/api-client";

// Auth token lives in localStorage, so it is never available during server
// rendering. useSyncExternalStore keeps the server snapshot (logged in) and
// swaps to the client snapshot after hydration without a hydration mismatch.
const subscribe = () => () => {};

export function useDemoMode(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => !hasAuthToken(),
    () => false
  );
}
