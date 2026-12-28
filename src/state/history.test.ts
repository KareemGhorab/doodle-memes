import { describe, expect, it } from "vitest";
import { commit, HISTORY_LIMIT, record, redo, startHistory, undo } from "./history";

describe("history", () => {
  it("undoes and redoes", () => {
    let h = record(record(startHistory(1), 2), 3);
    h = undo(h);
    expect(h.present).toBe(2);
    h = undo(h);
    expect(h.present).toBe(1);
    expect(undo(h)).toBe(h);
    h = redo(redo(h));
    expect(h.present).toBe(3);
    expect(redo(h)).toBe(h);
  });

  it("drops the redo steps after a new change", () => {
    const h = record(undo(record(startHistory(1), 2)), 9);
    expect(h.future).toEqual([]);
    expect(h.past).toEqual([1]);
  });

  it("records nothing when nothing changed", () => {
    const h = startHistory("same");
    expect(record(h, "same")).toBe(h);
  });

  it("turns one gesture into one step", () => {
    let h = startHistory(0);
    for (let i = 1; i <= 20; i++) h = record(h, i, "drag");
    expect(h.past).toEqual([0]);
    expect(undo(h).present).toBe(0);
  });

  it("starts a new step after commit, another key, or an undo", () => {
    let h = record(startHistory(0), 1, "drag");
    h = record(commit(h), 2, "drag");
    h = record(h, 3, "slider");
    expect(h.past).toEqual([0, 1, 2]);
    h = record(undo(h), 4, "slider");
    expect(h.past).toEqual([0, 1, 2]);
    expect(h.present).toBe(4);
  });

  it("keeps a limited number of steps", () => {
    let h = startHistory(0);
    for (let i = 1; i <= HISTORY_LIMIT + 50; i++) h = record(h, i);
    expect(h.past).toHaveLength(HISTORY_LIMIT);
    expect(h.past[0]).toBe(50);
  });
});
