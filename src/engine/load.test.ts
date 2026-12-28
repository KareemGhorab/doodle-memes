import { describe, expect, it } from "vitest";
import { limitSize, loadImageFile } from "./load";

describe("limitSize", () => {
  it("keeps sizes within the limits", () => {
    expect(limitSize({ w: 4000, h: 3000 })).toEqual({ w: 4000, h: 3000 });
  });

  it("shrinks by the long edge or by the total, whichever is stricter", () => {
    expect(limitSize({ w: 8192, h: 2048 })).toEqual({ w: 4096, h: 1024 });
    const square = limitSize({ w: 6000, h: 6000 });
    expect(square.w).toBe(square.h);
    expect(square.w * square.h).toBeLessThanOrEqual(12_000_000);
    expect(square.w).toBeGreaterThan(3450);
  });
});

it("refuses files that are not pictures", async () => {
  await expect(loadImageFile(new Blob(["hello"], { type: "text/plain" }))).rejects.toThrow("isn't a picture");
});
