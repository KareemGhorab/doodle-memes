import Image from "next/image";
import { ModeToggle } from "@/components/mode-toggle";

export function EditorHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[110rem] items-center gap-3 px-3 pt-2 pb-1 sm:px-4 sm:pt-3">
      <Image src="/logo.svg" alt="" width={36} height={36} priority className="size-9" />
      <h1 className="text-2xl leading-none font-bold sm:text-3xl">Doodle Memes</h1>
      <p className="hidden pt-1 text-lg text-muted-foreground sm:block">Pick a picture, add your words, copy it.</p>
      <div className="ml-auto">
        <ModeToggle />
      </div>
    </header>
  );
}
