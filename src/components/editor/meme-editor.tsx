"use client";

import { TemplateShelf } from "@/components/templates/template-shelf";
import { EditorProvider, useDoc, useEditor } from "./editor-context";
import { EditorHeader } from "./editor-header";
import { ExportBar } from "./export-bar";
import { IncomingPicture } from "./incoming-picture";
import { Stage } from "./stage";
import { ToolPanel } from "./tool-panel";
import { useMediaQuery } from "./use-media-query";
import { useMemeEditor } from "./use-meme-editor";
import { useShortcuts } from "./use-shortcuts";
import "./editor.css";

export function MemeEditor() {
  const editor = useMemeEditor();
  return (
    <EditorProvider value={editor}>
      <EditorLayout />
    </EditorProvider>
  );
}

function EditorLayout() {
  useShortcuts();
  const isWide = useMediaQuery("(min-width: 1024px)", true);
  return (
    <div className="sketch-focus sketch-desk flex min-h-dvh flex-1 flex-col overflow-x-clip lg:h-dvh lg:min-h-150 lg:flex-none">
      <EditorHeader />
      <main className="mx-auto grid w-full max-w-[110rem] flex-1 grid-cols-1 content-start px-3 pb-20 sm:grid-cols-[minmax(0,1fr)_20rem] sm:gap-x-2 sm:px-4 sm:pb-4 lg:min-h-0 lg:grid-cols-[17rem_minmax(0,1fr)_21rem] lg:content-stretch lg:pb-0 xl:grid-cols-[20.5rem_minmax(0,1fr)_21.5rem]">
        {isWide && <SideShelf />}
        <section
          aria-label="Your meme"
          className="sticky top-0 z-20 -mx-3 min-w-0 self-start border-b-2 bg-background px-3 sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 lg:static lg:flex lg:min-h-0 lg:flex-col lg:self-stretch"
        >
          <Stage />
          <ExportBar />
        </section>
        <ToolPanel />
      </main>
      <IncomingPicture />
    </div>
  );
}

function SideShelf() {
  const { pickTemplate } = useEditor();
  const slug = useDoc((doc) => doc.templateSlug);
  return (
    <aside className="hidden min-h-0 py-3 lg:flex">
      <div className="sketch-corners flex min-h-0 flex-1 border-2 bg-card p-1.5">
        <TemplateShelf selectedSlug={slug} onPick={pickTemplate} className="flex-1" />
      </div>
    </aside>
  );
}
