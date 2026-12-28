import { useSyncExternalStore } from "react";

const RECENT_KEY = "doodle-memes:recent";
const NONE: string[] = [];

let lastRaw: string | null = null;
let lastSlugs = NONE;

/** Same array back while the stored text is the same, as React requires. */
function readRecent(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(RECENT_KEY);
  } catch {
    return NONE; // Storage can be blocked, for example in private windows.
  }
  if (raw === lastRaw) return lastSlugs;
  lastRaw = raw;
  lastSlugs = NONE;
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    if (Array.isArray(parsed)) {
      const slugs = parsed.filter((slug): slug is string => typeof slug === "string");
      if (slugs.length) lastSlugs = slugs;
    }
  } catch {
    // Someone else's value under our key: treat it as empty.
  }
  return lastSlugs;
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === RECENT_KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", onChange);
  };
}

/**
 * Slugs the editor saved, newest first. Empty on the server and during
 * hydration. Storage events only fire in other tabs, but this re-reads on every
 * render too, so picking a template here keeps the list fresh.
 */
export function useRecentSlugs(): string[] {
  return useSyncExternalStore(subscribe, readRecent, () => NONE);
}
