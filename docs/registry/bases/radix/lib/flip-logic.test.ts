import { expect, test } from "vitest";

import { flipDeltas } from "@/registry/bases/radix/lib/flip-logic";

const tops = (o: Record<string, number>) => new Map(Object.entries(o));

test("only keys whose index changed animate", () => {
  const d = flipDeltas(
    ["a", "b", "c"],
    ["a", "c", "b"],
    tops({ a: 0, b: 40, c: 80 }),
    tops({ a: 0, b: 80, c: 40 }),
  );
  expect([...d]).toEqual([
    ["c", 40],
    ["b", -40],
  ]);
});

test("same order yields nothing even if offsets shifted", () => {
  expect(
    flipDeltas(
      ["a", "b"],
      ["a", "b"],
      tops({ a: 0, b: 40 }),
      tops({ a: 9, b: 49 }),
    ).size,
  ).toBe(0);
});

test("new keys and sub-pixel moves are skipped", () => {
  const d = flipDeltas(
    ["a"],
    ["n", "a"],
    tops({ a: 0 }),
    tops({ n: 0, a: 0.5 }),
  );
  expect(d.size).toBe(0);
});
