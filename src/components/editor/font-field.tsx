"use client";

import { useId, useState } from "react";
import { fontStack, MEME_FONTS, type MemeFont } from "@/engine";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const GROUPS: MemeFont["group"][] = ["Meme", "Hand-drawn", "Classic", "Arabic"];

interface FontFieldProps {
  font: string;
  onChange: (font: string) => void;
}

export function FontField({ font, onChange }: FontFieldProps) {
  const selectId = useId();
  const inputId = useId();
  const known = MEME_FONTS.some((f) => f.id === font);
  const [typed, setTyped] = useState(known ? "" : font);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={selectId} className="text-base">
        Font
      </Label>
      <Select
        value={known ? font : ""}
        onValueChange={(id) => {
          // Radix also reports "" when the value above is cleared.
          if (id === "") return;
          setTyped("");
          onChange(id);
        }}
      >
        <SelectTrigger
          id={selectId}
          className="w-full border-2 text-base pointer-coarse:data-[size=default]:h-11"
          style={{ fontFamily: fontStack(font) }}
        >
          <SelectValue placeholder={font} />
        </SelectTrigger>
        <SelectContent position="popper" className="sketch-corners max-h-72 border-2">
          {GROUPS.map((group) => (
            <SelectGroup key={group}>
              <SelectLabel className="text-base">{group}</SelectLabel>
              {MEME_FONTS.filter((f) => f.group === group).map((f) => (
                <SelectItem key={f.id} value={f.id} className="text-lg" style={{ fontFamily: f.stack }}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      <Label htmlFor={inputId} className="sr-only">
        Type a font name
      </Label>
      <Input
        id={inputId}
        value={typed}
        placeholder="Or type a font name on your device"
        autoComplete="off"
        spellCheck={false}
        maxLength={80}
        onChange={(event) => {
          const name = event.target.value;
          setTyped(name);
          if (name.trim() !== "") onChange(name);
        }}
        className="text-base md:text-base pointer-coarse:h-11"
      />
    </div>
  );
}
