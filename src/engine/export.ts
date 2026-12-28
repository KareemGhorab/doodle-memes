import type { AssetMap, MemeDoc } from "./types";

export interface ExportOptions { originalResolution: boolean }

/** Pixels per doc unit for the exported file, kept within safe canvas limits. */
export function exportScale(doc: MemeDoc, options: ExportOptions): number {
  void doc; void options;
  throw new Error("not implemented");
}

export async function exportPng(doc: MemeDoc, assets: AssetMap, options: ExportOptions): Promise<Blob> {
  void doc; void assets; void options;
  throw new Error("not implemented");
}
