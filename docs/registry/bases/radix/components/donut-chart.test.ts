import { describe, expect, it } from "vitest";

import {
  activeAfterKey,
  arcs,
  ariaSummary,
  assignColors,
  droppedCount,
  normalizeSlices,
  OTHER_ID,
  shareText,
  tableRows,
  UNFILLED_ID,
} from "@/registry/bases/radix/components/donut-chart-logic";

const d = (id: string, value: number) => ({
  id,
  label: id.toUpperCase(),
  value,
});

describe("normalizeSlices", () => {
  it("sorts descending with stable ties", () => {
    const s = normalizeSlices([d("a", 10), d("b", 30), d("c", 10)]);
    expect(s.map((x) => x.id)).toEqual(["b", "a", "c"]);
  });

  it("drops zero, negative and NaN values", () => {
    const s = normalizeSlices([d("a", 5), d("b", 0), d("c", -2), d("e", NaN)]);
    expect(s.map((x) => x.id)).toEqual(["a"]);
    expect(droppedCount([d("a", 5), d("b", 0), d("c", -2), d("e", NaN)])).toBe(
      2,
    );
  });

  it("returns nothing when all values are zero", () => {
    expect(normalizeSlices([d("a", 0), d("b", 0)])).toEqual([]);
    expect(normalizeSlices([])).toEqual([]);
  });

  it("merges small slices into a last Other slice", () => {
    const s = normalizeSlices([d("a", 90), d("b", 2), d("c", 1), d("e", 7)]);
    expect(s.map((x) => x.id)).toEqual(["a", "e", OTHER_ID]);
    const other = s.at(-1);
    expect(other?.value).toBe(3);
    expect(other?.members?.map((m) => m.id)).toEqual(["b", "c"]);
  });

  it("keeps a lone small slice instead of making an Other of one", () => {
    const s = normalizeSlices([d("a", 98), d("b", 2)]);
    expect(s.map((x) => x.id)).toEqual(["a", "b"]);
  });

  it("caps the count at maxSlices including Other", () => {
    const data = ["a", "b", "c", "e", "f"].map((id, i) => d(id, 50 - i * 5));
    const s = normalizeSlices(data, { maxSlices: 3 });
    expect(s).toHaveLength(3);
    expect(s.at(-1)?.id).toBe(OTHER_ID);
    expect(s.at(-1)?.members).toHaveLength(3);
  });

  it("shares sum to 1", () => {
    const s = normalizeSlices([d("a", 1), d("b", 2), d("c", 3)]);
    expect(s.reduce((n, x) => n + x.share, 0)).toBeCloseTo(1);
  });

  it("adds an Unfilled slice when total exceeds the sum", () => {
    const s = normalizeSlices([d("a", 25), d("b", 25)], { total: 100 });
    expect(s.at(-1)?.id).toBe(UNFILLED_ID);
    expect(s.at(-1)?.share).toBeCloseTo(0.5);
  });

  it("ignores a total below the sum", () => {
    const s = normalizeSlices([d("a", 25), d("b", 25)], { total: 10 });
    expect(s.map((x) => x.id)).toEqual(["a", "b"]);
  });
});

describe("arcs", () => {
  it("leaves no gap for a single slice", () => {
    const [a] = arcs([{ id: "a", share: 1 }]);
    expect(a?.startDeg).toBe(0);
    expect(a?.endDeg).toBeCloseTo(360);
  });

  it("keeps a gap between slices", () => {
    const [a, b] = arcs(
      [
        { id: "a", share: 0.5 },
        { id: "b", share: 0.5 },
      ],
      { gapDeg: 4 },
    );
    expect(b!.startDeg - a!.endDeg).toBeCloseTo(4);
  });

  it("gives a tiny slice a minimum visible length", () => {
    const [, tiny] = arcs([
      { id: "a", share: 0.999 },
      { id: "b", share: 0.001 },
    ]);
    expect(tiny!.endDeg - tiny!.startDeg).toBeCloseTo(1);
  });
});

describe("assignColors", () => {
  it("colours by input position, not rank", () => {
    const a = assignColors(normalizeSlices([d("a", 1), d("b", 9)]));
    const b = assignColors(normalizeSlices([d("a", 9), d("b", 1)]));
    expect(a.get("a")).toBe(b.get("a"));
    expect(a.get("b")).toBe(b.get("b"));
  });

  it("never gives two kept slices the same palette colour", () => {
    const data = [10, 1, 1, 1, 1, 1, 10].map((v, i) => d(`s${i}`, v));
    const colors = assignColors(normalizeSlices(data, { maxSlices: 3 }));
    expect(colors.get("s0")).not.toBe(colors.get("s6"));
  });

  it("uses a neutral colour for Other and honours explicit colours", () => {
    const s = normalizeSlices([
      { id: "a", label: "A", value: 95, color: "red" },
      d("b", 1),
      d("c", 2),
    ]);
    const c = assignColors(s);
    expect(c.get("a")).toBe("red");
    expect(c.get(OTHER_ID)).toBe("var(--muted-foreground)");
  });
});

describe("text helpers", () => {
  it("formats shares", () => {
    expect(shareText(0.004)).toBe("<1%");
    expect(shareText(0.38)).toBe("38%");
  });

  it("summarises for screen readers", () => {
    const s = normalizeSlices([d("a", 1), d("b", 2)]);
    expect(ariaSummary(s, "3", "Revenue by plan")).toBe(
      "Revenue by plan, 2 items, total 3",
    );
  });

  it("builds table rows", () => {
    const s = normalizeSlices([d("a", 1), d("b", 3)]);
    expect(tableRows(s, (n) => `$${n}`)).toEqual([
      { id: "b", label: "B", value: "$3", share: "75%" },
      { id: "a", label: "A", value: "$1", share: "25%" },
    ]);
  });
});

describe("activeAfterKey", () => {
  const s = [{ id: "a" }, { id: "b" }, { id: "c" }];

  it("starts at the ends when nothing is active", () => {
    expect(activeAfterKey(s, null, "ArrowRight")).toBe("a");
    expect(activeAfterKey(s, null, "ArrowLeft")).toBe("c");
  });

  it("wraps around", () => {
    expect(activeAfterKey(s, "c", "ArrowDown")).toBe("a");
    expect(activeAfterKey(s, "a", "ArrowUp")).toBe("c");
  });

  it("ignores other keys and empty lists", () => {
    expect(activeAfterKey(s, "b", "Enter")).toBe("b");
    expect(activeAfterKey([], null, "ArrowRight")).toBeNull();
  });
});
