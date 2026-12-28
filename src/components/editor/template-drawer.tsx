"use client";

import { useState } from "react";
import { LayoutGrid } from "lucide-react";
import { TemplateShelf } from "@/components/templates/template-shelf";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { useDoc, useEditor } from "./editor-context";

/** The template shelf for screens without room for it beside the picture. */
export function TemplateDrawer({ className }: { className?: string }) {
  const { pickTemplate } = useEditor();
  const [open, setOpen] = useState(false);
  const slug = useDoc((doc) => doc.templateSlug);
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button type="button" variant="outline" data-testid="open-templates" className={className}>
          <LayoutGrid aria-hidden />
          Templates
        </Button>
      </DrawerTrigger>
      <DrawerContent className="sketch-focus h-[80dvh]">
        <DrawerHeader className="pb-2">
          <DrawerTitle className="text-2xl">Pick a template</DrawerTitle>
          <DrawerDescription className="sr-only">Your words move to the new picture.</DrawerDescription>
        </DrawerHeader>
        <TemplateShelf
          selectedSlug={slug}
          onPick={(template) => {
            setOpen(false);
            void pickTemplate(template);
          }}
          className="flex-1 px-3"
        />
      </DrawerContent>
    </Drawer>
  );
}
