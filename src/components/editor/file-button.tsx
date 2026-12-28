"use client";

import { useRef, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";

interface FileButtonProps extends Omit<ComponentProps<typeof Button>, "onClick"> {
  onFile: (file: File) => void;
  inputTestId?: string;
}

/** A button that asks for one picture from the device. */
export function FileButton({ onFile, inputTestId, children, ...props }: FileButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button type="button" onClick={() => inputRef.current?.click()} {...props}>
        {children}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        data-testid={inputTestId}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Cleared, so picking the same file again still counts as a change.
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
    </>
  );
}
