import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  parseTextStyle,
  readRecent,
  readTextStyle,
  RECENT_KEY,
  rememberTemplate,
  rememberTextStyle,
  STYLE_KEY,
} from "./storage";

function fakeStorage(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

beforeEach(() => vi.stubGlobal("localStorage", fakeStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("text style", () => {
  it("keeps valid fields and drops the rest", () => {
    expect(
      parseTextStyle({ color: "#ABCDEF", outlineColor: "red", maxSize: 1e9, bold: 1, effect: "glow", italic: true, x: 1 }),
    ).toEqual({ color: "#ABCDEF", italic: true });
    for (const junk of [null, 5, "text", [], undefined]) expect(parseTextStyle(junk)).toEqual({});
  });

  it("adds up changes", () => {
    rememberTextStyle({ bold: true });
    rememberTextStyle({ color: "#ff0000" });
    expect(readTextStyle()).toEqual({ bold: true, color: "#ff0000" });
  });

  it("survives damaged or blocked storage", () => {
    vi.stubGlobal("localStorage", fakeStorage({ [STYLE_KEY]: "{oops", [RECENT_KEY]: '{"a":1}' }));
    expect(readTextStyle()).toEqual({});
    expect(readRecent()).toEqual([]);
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    expect(readTextStyle()).toEqual({});
    expect(() => rememberTextStyle({ bold: true })).not.toThrow();
    vi.stubGlobal("localStorage", undefined);
    expect(() => rememberTemplate("a")).not.toThrow();
  });
});

describe("recent templates", () => {
  it("lists newest first, once each, at most 12", () => {
    for (let i = 0; i < 15; i++) rememberTemplate(`t${i}`);
    rememberTemplate("t10");
    const recent = readRecent();
    expect(recent).toHaveLength(12);
    expect(recent.slice(0, 3)).toEqual(["t10", "t14", "t13"]);
  });
});
