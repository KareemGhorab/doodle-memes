"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface IconButtonProps extends Omit<ComponentProps<typeof Button>, "size" | "aria-label"> {
  /** Accessible name, also shown as a tooltip. */
  label: string;
}

export function IconButton({ label, className, variant = "outline", ...props }: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant={variant}
          size="icon"
          aria-label={label}
          className={cn("size-9 pointer-coarse:size-11", className)}
          {...props}
        />
      </TooltipTrigger>
      <TooltipContent className="text-base">{label}</TooltipContent>
    </Tooltip>
  );
}
