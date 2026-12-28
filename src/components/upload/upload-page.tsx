"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { KeyForm } from "./key-form";
import { UploadForm } from "./upload-form";
import { useUploadKey } from "./upload-key";
import "../editor/editor.css";

export function UploadPage() {
  const key = useUploadKey();
  return (
    <div className="sketch-focus sketch-desk flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 pt-3 pb-1">
        <Image src="/logo.svg" alt="" width={36} height={36} priority className="size-9" />
        <h1 className="text-2xl leading-none font-bold sm:text-3xl">Add templates</h1>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="outline" className="h-11 border-2 text-base">
            <Link href="/">
              <ArrowLeftIcon aria-hidden />
              Editor
            </Link>
          </Button>
          <ModeToggle />
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-4 pb-12">
        {key === null && <KeyForm />}
        {key && <UploadForm uploadKey={key} />}
      </main>
    </div>
  );
}
