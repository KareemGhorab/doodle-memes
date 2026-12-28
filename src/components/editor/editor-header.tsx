"use client";

import Image from "next/image";
import Link from "next/link";
import { ImagePlusIcon } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { useUploadKey } from "@/components/upload/upload-key";

export function EditorHeader() {
  // Only devices that hold the owner's key see the link. Everyone else has no use for it.
  const isOwner = Boolean(useUploadKey());
  return (
    <header className="mx-auto flex w-full max-w-[110rem] items-center gap-3 px-3 pt-2 pb-1 sm:px-4 sm:pt-3">
      <Image src="/logo.svg" alt="" width={36} height={36} priority className="size-9" />
      <h1 className="text-2xl leading-none font-bold sm:text-3xl">Doodle Memes</h1>
      <p className="hidden pt-1 text-lg text-muted-foreground sm:block">Pick a picture, add your words, copy it.</p>
      <div className="ml-auto flex items-center gap-2">
        {isOwner && (
          <Button asChild variant="outline" className="border-2 text-base pointer-coarse:h-11">
            <Link href="/upload">
              <ImagePlusIcon aria-hidden />
              Add <span className="sr-only sm:not-sr-only">templates</span>
            </Link>
          </Button>
        )}
        <ModeToggle />
      </div>
    </header>
  );
}
