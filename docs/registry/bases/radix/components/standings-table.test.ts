import { describe, expect, test } from "vitest";

import {
  cutLinesByIndex,
  describeMovement,
  rankLabel,
  tiedIds,
  tieGroups,
} from "@/registry/bases/radix/components/standings-table-logic";

describe("tieGroups", () => {
  test("only shared ranks", () => {
    const g = tieGroups([
      { id: "a", rank: 1 },
      { id: "b", rank: 2 },
      { id: "c", rank: 2 },
    ]);
    expect([...g.keys()]).toEqual([2]);
    expect(g.get(2)).toEqual(["b", "c"]);
  });
  test("splits neighbouring runs when the rank changes (2,2,3,3)", () => {
    const g = tieGroups([
      { id: "a", rank: 2 },
      { id: "b", rank: 2 },
      { id: "c", rank: 3 },
      { id: "d", rank: 3 },
    ]);
    expect([...g.entries()]).toEqual([
      [2, ["a", "b"]],
      [3, ["c", "d"]],
    ]);
  });
  test("none", () => {
    expect(tieGroups([{ id: "a", rank: 1 }]).size).toBe(0);
  });
});

describe("rankLabel", () => {
  test("marks ties", () => {
    expect(rankLabel(2, true)).toBe("T2");
    expect(rankLabel(2, false)).toBe("2");
  });
});

describe("cutLinesByIndex", () => {
  test("line falls between rank <= N and the next below N", () => {
    const m = cutLinesByIndex(
      [1, 2, 3, 4],
      [{ afterRank: 2, label: "Advance" }],
    );
    expect([...m.keys()]).toEqual([1]);
  });
  test("tied rows straddling are kept together", () => {
    const m = cutLinesByIndex([1, 2, 2, 4], [{ afterRank: 2, label: "x" }]);
    expect([...m.keys()]).toEqual([2]);
  });
  test("no line after the last row", () => {
    expect(cutLinesByIndex([1, 2], [{ afterRank: 2, label: "x" }]).size).toBe(
      0,
    );
  });
});

describe("describeMovement", () => {
  test("directions", () => {
    expect(describeMovement(2)).toEqual({ dir: "up", text: "Up 2 places" });
    expect(describeMovement(-1)).toEqual({ dir: "down", text: "Down 1 place" });
    expect(describeMovement(0)?.dir).toBe("same");
  });
  test("unknown", () => {
    expect(describeMovement(undefined)).toBeNull();
  });
});

describe("explicit tied flag", () => {
  const rows = [
    { id: "a", rank: 1 },
    { id: "b", rank: 2, tied: true },
    { id: "c", rank: 3, tied: true },
    { id: "d", rank: 4 },
  ];
  test("wins over inference when ranks are unique", () => {
    expect([...tiedIds(rows)]).toEqual(["b", "c"]);
  });
  test("groups a run of flagged rows", () => {
    expect([...tieGroups(rows).values()]).toEqual([["b", "c"]]);
  });
  test("tied:false suppresses a shared rank", () => {
    const g = tiedIds([
      { id: "a", rank: 1, tied: false },
      { id: "b", rank: 1, tied: false },
    ]);
    expect(g.size).toBe(0);
  });
  test("unflagged rows still infer from equal rank", () => {
    expect([
      ...tiedIds([
        { id: "a", rank: 1 },
        { id: "b", rank: 1 },
      ]),
    ]).toEqual(["a", "b"]);
  });
});
