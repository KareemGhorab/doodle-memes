/** Longest name the form takes. */
export const MAX_NAME = 80;

/** The upload page, ready to name the first picture after what someone searched for. */
export function uploadHref(name = ""): string {
  const wanted = name.trim();
  return wanted ? `/upload?name=${encodeURIComponent(wanted)}` : "/upload";
}

/** The name in the page's address, tidied like the ones that come from files. */
export function requestedName(search: string): string {
  const name = (new URLSearchParams(search).get("name") ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
  return name.charAt(0).toUpperCase() + name.slice(1);
}
