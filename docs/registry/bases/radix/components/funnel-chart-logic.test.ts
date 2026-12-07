import { describe, expect, test } from "vitest";

import {
  BAND_MAX,
  BAND_MIN,
  bandGradientStops,
  bandWidths,
  DEFAULT_BAND_COLOR,
  funnelConversion,
  funnelStages,
  HAIRLINE,
  haloWidths,
  RIBBON_LAYOUT,
  ribbonHeight,
  ribbonPath,
  ribbonSegments,
  stageAriaText,
  stageCenterY,
} from "@/registry/bases/radix/components/funnel-chart-logic";

const stages = [
  { key: "opened", label: "Opened", count: 200 },
  { key: "signed_in", label: "Signed in", count: 150 },
  { key: "submitted", label: "Submitted", count: 30 },
];

describe("funnelStages", () => {
  test("numbers each stage from 1 with its share of the first", () => {
    const rows = funnelStages(stages);
    expect(rows.map((r) => r.number)).toEqual([1, 2, 3]);
    expect(rows.map((r) => r.share)).toEqual([1, 0.75, 0.15]);
  });
  test("counts who dropped since the stage before, and that share", () => {
    const [first, second, third] = funnelStages(stages);
    expect(first).toMatchObject({ dropped: 0, droppedShare: null });
    expect(second).toMatchObject({ dropped: 50, droppedShare: 0.25 });
    expect(third?.dropped).toBe(120);
    expect(third?.droppedShare).toBeCloseTo(0.8);
  });
  test("marks the highlighted stage only", () => {
    expect(funnelStages(stages, "submitted").map((r) => r.highlighted)).toEqual(
      [false, false, true],
    );
    expect(funnelStages(stages).some((r) => r.highlighted)).toBe(false);
  });
  test("an empty first stage gives no shares; a rise is never a negative drop", () => {
    const rows = funnelStages([
      { key: "a", label: "A", count: 0 },
      { key: "b", label: "B", count: 4 },
    ]);
    expect(rows.map((r) => r.share)).toEqual([0, 0]);
    expect(rows[1]).toMatchObject({ dropped: 0, droppedShare: null });
  });
  test("shares never pass 100%", () => {
    const rows = funnelStages([
      { key: "a", label: "A", count: 10 },
      { key: "b", label: "B", count: 12 },
    ]);
    expect(rows[1]?.share).toBe(1);
  });
});

describe("funnelConversion", () => {
  test("is the last stage over the first", () => {
    expect(funnelConversion(stages)).toBeCloseTo(0.15);
  });
  test("is unknown with no stages or an empty first stage", () => {
    expect(funnelConversion([])).toBeNull();
    expect(funnelConversion([{ count: 0 }])).toBeNull();
  });
});

describe("stageAriaText", () => {
  test("reads a stage in full, with its units and the drop before it", () => {
    const [first, , last] = funnelStages(stages, "submitted");
    if (!first || !last) throw new Error("rows");
    expect(
      stageAriaText(
        first,
        { one: "visit", many: "visits" },
        "Most visits lost",
      ),
    ).toBe("Stage 1, Opened: 200 visits, 100% of the first stage.");
    expect(
      stageAriaText(last, { one: "visit", many: "visits" }, "Most visits lost"),
    ).toBe(
      "Stage 3, Submitted: 30 visits, 15% of the first stage. 120 visits (80%) dropped off since the stage before. Most visits lost.",
    );
  });
});

describe("bandWidths", () => {
  test("follows each count over the first, the first at full band width", () => {
    expect(bandWidths([200, 100, 50])).toEqual([
      BAND_MAX,
      BAND_MAX / 2,
      BAND_MAX / 4,
    ]);
  });
  test("a small count keeps a visible width; 0 is a hairline", () => {
    const [, tiny, none] = bandWidths([1000, 1, 0]);
    expect(tiny).toBe(BAND_MIN);
    expect(none).toBe(HAIRLINE);
  });
  test("an empty first stage draws every stage as a hairline", () => {
    expect(bandWidths([0, 0])).toEqual([HAIRLINE, HAIRLINE]);
  });
  test("a rise never passes the full band", () => {
    expect(bandWidths([10, 20])).toEqual([BAND_MAX, BAND_MAX]);
  });
  test("a single stage is the full band", () => {
    expect(bandWidths([7])).toEqual([BAND_MAX]);
  });
});

describe("haloWidths", () => {
  test("widens each band, never past the track; a hairline stays one", () => {
    expect(haloWidths([BAND_MAX, 10, HAIRLINE], 10)).toEqual([
      Math.min(100, BAND_MAX + 10),
      20,
      HAIRLINE,
    ]);
    expect(haloWidths([95], 20)).toEqual([100]);
  });
});

describe("ribbon geometry", () => {
  const { row, gap, flat } = RIBBON_LAYOUT;
  test("stage centres sit in the middle of each row, a gap apart", () => {
    expect(stageCenterY(0)).toBe(row / 2);
    expect(stageCenterY(1)).toBe(row + gap + row / 2);
    expect(ribbonHeight(3)).toBe(3 * row + 2 * gap);
    expect(ribbonHeight(0)).toBe(0);
  });
  test("the edge is continuous: each piece starts where the last ended", () => {
    const pieces = ribbonSegments([76, 40, 4, 0.6]);
    for (let i = 1; i < pieces.length; i++)
      expect(pieces[i]?.from).toEqual(pieces[i - 1]?.to as [number, number]);
    expect(pieces[0]?.from).toEqual([50 + 76 / 2, 0]);
    expect(pieces.at(-1)?.to).toEqual([50 + 0.3, ribbonHeight(4)]);
  });
  test("between stages the edge is a smooth S: flat tangents at both ends", () => {
    const curve = ribbonSegments([76, 38]).find((p) => p.kind === "curve");
    if (!curve || curve.kind !== "curve") throw new Error("no curve");
    expect(curve.from).toEqual([88, stageCenterY(0) + flat / 2]);
    expect(curve.to).toEqual([69, stageCenterY(1) - flat / 2]);
    // Control points share their end's x: the edge leaves and lands vertically.
    expect(curve.c1[0]).toBe(88);
    expect(curve.c2[0]).toBe(69);
    expect(curve.c1[1]).toBe(curve.c2[1]);
  });
  test("each stage row is flat around its pill", () => {
    const pieces = ribbonSegments([76, 38]);
    const lines = pieces.filter((p) => p.kind === "line");
    expect(lines[0]?.to).toEqual([88, stageCenterY(0) + flat / 2]);
    expect(lines[1]?.from).toEqual([69, stageCenterY(1) - flat / 2]);
  });
  test("the path is one closed shape, mirrored about the centre", () => {
    const d = ribbonPath([76, 38]);
    expect(d.startsWith("M88 0")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d).toContain(`L12 0`);
    expect(d).toContain("C");
  });
  test("a single stage is a straight band; no stages draw nothing", () => {
    expect(ribbonPath([76])).toBe(
      `M88 0L88 ${ribbonHeight(1)}L12 ${ribbonHeight(1)}L12 0Z`,
    );
    expect(ribbonPath([])).toBe("");
  });
});

describe("bandGradientStops", () => {
  test("no colours: no gradient, the ribbon stays one blue", () => {
    expect(bandGradientStops([undefined, undefined])).toBeNull();
  });
  test("holds each colour over its stage's flat section and blends across the curve", () => {
    const stops = bandGradientStops(["red", "blue"]);
    expect(stops).toEqual([
      { offset: 0, color: "red" },
      { offset: Math.round((44 / 168) * 10_000) / 10_000, color: "red" },
      { offset: Math.round((124 / 168) * 10_000) / 10_000, color: "blue" },
      { offset: 1, color: "blue" },
    ]);
  });
  test("a stage without a colour takes the funnel's blue", () => {
    expect(bandGradientStops(["red", undefined])?.at(-1)?.color).toBe(
      DEFAULT_BAND_COLOR,
    );
  });
});
