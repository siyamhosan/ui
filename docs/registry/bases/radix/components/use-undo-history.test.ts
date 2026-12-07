import { expect, test } from "vitest";

import {
  HISTORY_LIMIT,
  type HistoryAction,
  type HistoryState,
  initHistory,
  reduceHistory,
} from "@/registry/bases/radix/components/use-undo-history";

const run = <T>(s: HistoryState<T>, ...as: HistoryAction<T>[]) =>
  as.reduce(reduceHistory, s);
const set = (value: number, commit = true): HistoryAction<number> => ({
  type: "set",
  value,
  commit,
  limit: HISTORY_LIMIT,
});

test("set records, undo and redo walk it", () => {
  let s = run(initHistory(0), set(1), set(2));
  expect(s.present).toBe(2);
  s = run(s, { type: "undo" });
  expect(s.present).toBe(1);
  s = run(s, { type: "undo" });
  expect(s.present).toBe(0);
  s = run(s, { type: "undo" });
  expect(s.present).toBe(0);
  s = run(s, { type: "redo" }, { type: "redo" }, { type: "redo" });
  expect(s.present).toBe(2);
});
test("a new edit clears redo", () => {
  const s = run(initHistory(0), set(1), { type: "undo" }, set(5));
  expect(s.future).toEqual([]);
  expect(s.present).toBe(5);
});
test("history is capped at 50 steps", () => {
  let s = initHistory(0);
  for (let i = 1; i <= 80; i++) s = run(s, set(i));
  expect(s.past.length).toBe(HISTORY_LIMIT);
  expect(s.past[0]).toBe(30);
  expect(s.present).toBe(80);
});
test("a drag is one step: live sets, one commit", () => {
  let s = run(initHistory(10), set(11, false), set(12, false), set(13, false));
  expect(s.past).toEqual([]);
  s = run(s, { type: "commit", limit: HISTORY_LIMIT });
  expect(s.past).toEqual([10]);
  expect(s.present).toBe(13);
  expect(run(s, { type: "undo" }).present).toBe(10);
});
test("undo during a drag cancels it; commit without change records nothing", () => {
  let s = run(initHistory(10), set(11, false), { type: "undo" });
  expect(s.present).toBe(10);
  expect(s.pending).toBeNull();
  s = run(initHistory(1), set(2, false), set(1, false), {
    type: "commit",
    limit: HISTORY_LIMIT,
  });
  expect(s.past).toEqual([]);
});
test("null and undefined documents work", () => {
  const s = run(initHistory<number | null>(null), {
    type: "set",
    value: 1,
    commit: true,
    limit: 50,
  });
  expect(run(s, { type: "undo" }).present).toBeNull();
});
test("reset clears history", () => {
  const s = run(initHistory(0), set(1), { type: "reset", value: 9 });
  expect(s).toEqual(initHistory(9));
});
