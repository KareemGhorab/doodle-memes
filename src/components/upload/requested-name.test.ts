import { describe, expect, it } from "vitest";
import { MAX_NAME, requestedName, uploadHref } from "./requested-name";

const roundTrip = (name: string) => requestedName(new URL(uploadHref(name), "https://example.test").search);

describe("the name carried to the upload page", () => {
  it("survives the trip through the address", () => {
    expect(roundTrip("  grumpy   otter ")).toBe("Grumpy otter");
    expect(roundTrip("cats & dogs = 100%?")).toBe("Cats & dogs = 100%?");
    expect(roundTrip("نظرة غضب")).toBe("نظرة غضب");
  });

  it("is left out when nothing was searched for", () => {
    expect(uploadHref("  ")).toBe("/upload");
    expect(requestedName("")).toBe("");
  });

  it("fits the name field", () => {
    expect(roundTrip("a".repeat(200))).toHaveLength(MAX_NAME);
  });
});
