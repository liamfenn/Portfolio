"use client";

import { useSyncExternalStore } from "react";

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribe(callback: () => void) {
  const query = matchMedia(reducedQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const snapshot = () => matchMedia(reducedQuery).matches;
const serverSnapshot = () => false;

export const useReducedMotionPreference = () => useSyncExternalStore(subscribe, snapshot, serverSnapshot);
