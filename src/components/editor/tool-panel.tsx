"use client";

import { ImageIcon, PenLine, Sticker, Type, type LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Tool } from "@/state/editor";
import { DrawPanel } from "./draw-panel";
import { useEditor, useEditorState } from "./editor-context";
import { OriginalSizeSwitch } from "./export-bar";
import { PicturePanel } from "./picture-panel";
import { StickersPanel } from "./stickers-panel";
import { TemplateDrawer } from "./template-drawer";
import { TextPanel } from "./text-panel";

const TOOLS: { value: Tool; label: string; Icon: LucideIcon; Panel: () => React.ReactNode }[] = [
  { value: "text", label: "Text", Icon: Type, Panel: TextPanel },
  { value: "stickers", label: "Stickers", Icon: Sticker, Panel: StickersPanel },
  { value: "draw", label: "Draw", Icon: PenLine, Panel: DrawPanel },
  { value: "picture", label: "Picture", Icon: ImageIcon, Panel: PicturePanel },
];

/**
 * The tools as folder tabs beside the picture. On phones the tabs sit at the
 * bottom of the screen, within reach of a thumb, next to the templates.
 */
export function ToolPanel() {
  const { dispatch } = useEditor();
  const tool = useEditorState((state) => state.tool);
  const starting = useEditorState((state) => state.status === "starting");
  return (
    <Tabs
      value={tool}
      onValueChange={(value) => {
        const next = TOOLS.find((t) => t.value === value);
        if (next) dispatch({ type: "set-tool", tool: next.value });
      }}
      className="gap-0 sm:pt-3 lg:min-h-0 lg:pb-3"
    >
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-stretch border-t-2 bg-background pb-[env(safe-area-inset-bottom)] sm:static sm:flex-col sm:gap-3 sm:border-0 sm:bg-transparent sm:pb-0">
        <TemplateDrawer className="h-14 w-1/5 flex-col gap-0.5 rounded-none! border-0 bg-transparent px-0 text-base shadow-none dark:bg-transparent dark:sm:bg-input/30 has-[>svg]:px-0 sm:h-11 sm:w-full sm:flex-row sm:gap-2 sm:border-2 sm:bg-background lg:hidden" />
        <TabsList
          aria-label="Tools"
          className="h-auto! w-4/5 items-stretch rounded-none! bg-transparent p-0 sm:w-full sm:items-end sm:gap-1 sm:px-1"
        >
          {TOOLS.map(({ value, label, Icon }) => (
            <TabsTrigger
              key={value}
              value={value}
              data-testid={`tab-${value}`}
              className="sketch-tab h-14 flex-col gap-0.5 border-0 px-1 text-base text-muted-foreground shadow-none! data-[state=active]:bg-accent sm:h-10 sm:flex-row sm:gap-1.5 sm:border-2 sm:border-b-0 sm:border-foreground/40 sm:bg-muted sm:data-[state=active]:h-11 sm:data-[state=active]:border-foreground sm:data-[state=active]:bg-card dark:sm:data-[state=active]:bg-card"
            >
              <Icon aria-hidden className="size-4.5 sm:hidden xl:block" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {TOOLS.map(({ value, Panel }) => (
        <TabsContent
          key={value}
          value={value}
          className="-mx-3 min-h-0 px-3 pt-4 sketch-corners sm:mx-0 sm:border-2 sm:bg-card sm:p-4 lg:overflow-y-auto lg:overscroll-contain"
        >
          {starting ? <LoadingRows /> : <Panel />}
          <OriginalSizeSwitch className="mt-4 border-t-2 border-dashed pt-3 lg:hidden" />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function LoadingRows() {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <Skeleton className="h-22 rounded-md!" />
      <Skeleton className="h-22 rounded-md!" />
    </div>
  );
}
