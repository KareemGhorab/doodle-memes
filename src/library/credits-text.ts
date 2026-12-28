import type { Template, TemplateLicense } from "@/engine/types";

const LICENSE_LINKS: Record<TemplateLicense, string> = {
  "CC0-1.0": "[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)",
  "PDM-1.0": "[Public domain](https://creativecommons.org/publicdomain/mark/1.0/)",
  MIT: "[MIT](LICENSE)",
  "owner-supplied": "Supplied by the site owner",
};

const COLLECTIONS: [host: string, name: string][] = [
  ["artic.edu", "Art Institute of Chicago"],
  ["clevelandart.org", "Cleveland Museum of Art"],
  ["metmuseum.org", "The Metropolitan Museum of Art"],
  ["rijksmuseum.nl", "Rijksmuseum"],
  ["smk.dk", "SMK, National Gallery of Denmark"],
  ["si.edu", "Smithsonian Institution"],
  ["nasa.gov", "NASA"],
  ["loc.gov", "Library of Congress"],
  ["wikimedia.org", "Wikimedia Commons"],
  ["flickr.com", "Flickr, public institutions"],
];

export function collectionOf(template: Pick<Template, "kind" | "license" | "source">): string {
  if (template.kind === "doodle" || (template.license === "MIT" && !template.source)) return "Doodle Memes originals";
  if (!template.source) return "Added by the site owner";
  const host = new URL(template.source).hostname;
  const known = COLLECTIONS.find(([suffix]) => host === suffix || host.endsWith(`.${suffix}`));
  return known ? known[1] : host.replace(/^www\./, "");
}

/** Titles come from other people's catalogues, so keep them from acting as markdown. */
function plain(text: string): string {
  return text.replace(/\s+/g, " ").trim().replace(/[\\`*_[\]<>|]/g, "\\$&");
}

function linkTarget(address: string): string {
  return address.replace(/\(/g, "%28").replace(/\)/g, "%29").replace(/\s/g, "%20");
}

export function creditsMarkdown(templates: Template[]): string {
  const groups = new Map<string, Template[]>();
  for (const template of templates) {
    const name = collectionOf(template);
    groups.set(name, [...(groups.get(name) ?? []), template]);
  }
  const order = [...groups.keys()].sort((a, b) => groups.get(b)!.length - groups.get(a)!.length || a.localeCompare(b));

  const lines = [
    "# Credits",
    "",
    "<!-- Written by `pnpm templates:credits`. Change src/data/templates.json, not this file. -->",
    "",
    "The pictures below are free to reuse. Thank you to the museums, libraries and agencies that share them.",
    ...(templates.some(({ license }) => license === "owner-supplied")
      ? ["The exception is anything marked \"Supplied by the site owner\": ask before you reuse those."]
      : []),
    "They don't endorse this project or anything people make with it. The template names are our own jokes, not the original titles.",
    "",
    "| Collection | Templates |",
    "| --- | --- |",
    ...order.map((name) => `| ${plain(name)} | ${groups.get(name)!.length} |`),
  ];
  for (const name of order) {
    lines.push("", `## ${plain(name)}`, "");
    const sorted = [...groups.get(name)!].sort((a, b) => a.name.localeCompare(b.name, "en"));
    for (const template of sorted) {
      const credit = plain(template.credit);
      const from = template.source ? `[${credit || "Source"}](${linkTarget(template.source)})` : credit;
      lines.push(`- **${plain(template.name)}**: ${from ? `${from}. ` : ""}${LICENSE_LINKS[template.license]}`);
    }
  }
  return `${lines.join("\n")}\n`;
}
