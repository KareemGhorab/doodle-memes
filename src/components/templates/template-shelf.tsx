"use client";

import type { Template } from "@/engine";

export interface TemplateShelfProps {
  selectedSlug: string | null;
  onPick: (template: Template) => void;
  className?: string;
}

export function TemplateShelf({ className }: TemplateShelfProps) {
  return <div className={className} />;
}
