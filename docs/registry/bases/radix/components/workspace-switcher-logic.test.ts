import { describe, expect, test } from "vitest";

import {
  pushRecent,
  toOptions,
} from "@/registry/bases/radix/components/workspace-switcher-logic";

const ws = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: `w${i}`, label: `W${i}` }));

describe("workspace switcher", () => {
  test("pushRecent dedupes, fronts and caps", () => {
    expect(pushRecent(["a", "b", "c"], "c", 3)).toEqual(["c", "a", "b"]);
    expect(pushRecent(["a", "b", "c"], "d", 3)).toEqual(["d", "a", "b"]);
  });
  test("flat when few workspaces or no recents", () => {
    expect(toOptions(ws(3), { recentIds: ["w1"] }).every((o) => !o.group)).toBe(
      true,
    );
    expect(toOptions(ws(8)).every((o) => !o.group)).toBe(true);
  });
  test("recents first, never duplicated", () => {
    const out = toOptions(ws(8), { recentIds: ["w5", "zz", "w2"] });
    expect(out.slice(0, 2).map((o) => [o.value, o.group])).toEqual([
      ["w5", "Recent"],
      ["w2", "Recent"],
    ]);
    expect(out).toHaveLength(8);
    expect(new Set(out.map((o) => o.value)).size).toBe(8);
    expect(out[2]?.group).toBe("All");
  });
});
