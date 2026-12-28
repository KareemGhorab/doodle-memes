import { useSyncExternalStore } from "react";

const STORAGE_KEY = "doodle-memes:github-key";
const listeners = new Set<() => void>();
/** Used when the key shouldn't be remembered, or storage is blocked. Gone after a reload. */
let forThisVisit: string | null = null;

function readKey(): string | null {
  if (forThisVisit) return forThisVisit;
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function announce() {
  for (const listener of listeners) listener();
}

export function saveKey(key: string, remember: boolean): void {
  forThisVisit = key;
  if (remember) {
    try {
      localStorage.setItem(STORAGE_KEY, key);
    } catch {
      // It still works until the page is closed.
    }
  }
  announce();
}

export function forgetKey(): void {
  forThisVisit = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing could have been stored either.
  }
  announce();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The owner's GitHub key on this device. undefined until the page has woken up in the browser. */
export function useUploadKey(): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(subscribe, readKey, () => undefined);
}
