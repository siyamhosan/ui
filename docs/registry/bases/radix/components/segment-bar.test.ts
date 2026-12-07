import { describe, expect, test } from "vitest";

import {
  CATEGORICAL_FILL,
  categoricalColor,
  colorRamp,
  legendRows,
  RAMP_FILL,
  rampFill,
  segmentFill,
  segmentShares,
} from "@/registry/bases/radix/components/segment-bar-logic";

describe("segmentShares", () => {
  test("is each part over the whole", () => {
    expect(
      segmentShares([
        { label: "a", value: 3 },
        { label: "b", value: 1 },
      ]),
    ).toEqual([0.75, 0.25]);
  });
  test("an empty whole gives no shares; negatives count as none", () => {
    expect(segmentShares([{ label: "a", value: 0 }])).toEqual([0]);
    expect(
      segmentShares([
        { label: "a", value: -2 },
        { label: "b", value: 2 },
      ]),
    ).toEqual([0, 1]);
  });
});

describe("rampFill", () => {
  test("goes lighter by order and holds the lightest after the end", () => {
    expect(rampFill(0)).toBe("bg-info");
    expect(rampFill(99)).toBe(RAMP_FILL[RAMP_FILL.length - 1]);
  });
});

describe("segmentFill", () => {
  test("ramp is the one-hue ramp", () => {
    expect(segmentFill(0, "ramp")).toBe("bg-info");
    expect(segmentFill(2, "ramp")).toBe(rampFill(2));
  });
  test("categorical gives each part its own hue, none blue, and repeats after six", () => {
    const fills = [0, 1, 2, 3, 4, 5].map((i) => segmentFill(i, "categorical"));
    expect(new Set(fills).size).toBe(6);
    expect(fills.some((f) => f.includes("info"))).toBe(false);
    expect(segmentFill(6, "categorical")).toBe(CATEGORICAL_FILL[0]);
  });
});

describe("categoricalColor", () => {
  test("is the same slot as the categorical fill, as a CSS colour", () => {
    expect(categoricalColor(0)).toBe("var(--cat-1)");
    expect(segmentFill(0, "categorical")).toBe("bg-cat-1");
    expect(categoricalColor(5)).toBe("var(--cat-6)");
    expect(categoricalColor(6)).toBe("var(--cat-1)");
  });
});

describe("colorRamp", () => {
  test("is one hue from full to faded, in order", () => {
    const ramp = colorRamp("var(--cat-4)", 3);
    expect(ramp).toEqual([
      "var(--cat-4)",
      "color-mix(in oklab, var(--cat-4) 73%, var(--card))",
      "color-mix(in oklab, var(--cat-4) 45%, var(--card))",
    ]);
  });
  test("one part is the colour itself; none is empty", () => {
    expect(colorRamp("red", 1)).toEqual(["red"]);
    expect(colorRamp("red", 0)).toEqual([]);
  });
});

describe("legendRows", () => {
  test("parts without a group are rows of their own", () => {
    expect(
      legendRows([
        { label: "a", value: 1 },
        { label: "b", value: 3 },
      ]),
    ).toEqual([
      { kind: "part", index: 0, nested: false },
      { kind: "part", index: 1, nested: false },
    ]);
  });
  test("a run of parts in one group sits under a header with their sum and share", () => {
    expect(
      legendRows([
        { label: "draft", value: 2 },
        { label: "Owner", value: 3, group: "Details" },
        { label: "Member 1", value: 1, group: "Details" },
        { label: "archived", value: 2 },
      ]),
    ).toEqual([
      { kind: "part", index: 0, nested: false },
      { kind: "group", label: "Details", value: 4, share: 0.5, first: 1 },
      { kind: "part", index: 1, nested: true },
      { kind: "part", index: 2, nested: true },
      { kind: "part", index: 3, nested: false },
    ]);
  });
});
