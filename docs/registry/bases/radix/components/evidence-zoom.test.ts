import { describe, expect, test } from "vitest";

import {
  actualScale,
  clampView,
  fitSize,
  pdfSrc,
  wheelFactor,
  zoomAt,
} from "@/registry/bases/radix/components/evidence-zoom-logic";

const stage = { w: 400, h: 300 };
const fit = fitSize({ w: 800, h: 600 }, stage);

describe("evidence zoom", () => {
  test("fit contains and never upscales", () => {
    expect(fit).toEqual({ w: 400, h: 300 });
    expect(fitSize({ w: 100, h: 50 }, stage)).toEqual({ w: 100, h: 50 });
    expect(fitSize({ w: 0, h: 0 }, stage)).toEqual({ w: 0, h: 0 });
  });
  test("actual size is natural / fit", () => {
    expect(actualScale({ w: 800, h: 600 }, fit)).toBe(2);
  });
  test("pan is clamped to the overflow and centred when smaller", () => {
    expect(clampView({ scale: 2, x: 999, y: -999 }, fit, stage)).toEqual({
      scale: 2,
      x: 200,
      y: -150,
    });
    expect(clampView({ scale: 1, x: 50, y: 50 }, fit, stage)).toEqual({
      scale: 1,
      x: 0,
      y: 0,
    });
  });
  test("zoom keeps the point under the cursor fixed", () => {
    const v = zoomAt(
      { scale: 1, x: 0, y: 0 },
      2,
      { x: 100, y: 50 },
      fit,
      stage,
    );
    // image point under the anchor: (anchor - offset) / scale.
    expect((100 - v.x) / v.scale).toBeCloseTo(100);
    expect((50 - v.y) / v.scale).toBeCloseTo(50);
  });
  test("scale is clamped", () => {
    expect(
      zoomAt({ scale: 1, x: 0, y: 0 }, 50, { x: 0, y: 0 }, fit, stage).scale,
    ).toBe(8);
    expect(
      zoomAt({ scale: 1, x: 0, y: 0 }, 0.01, { x: 0, y: 0 }, fit, stage).scale,
    ).toBe(0.5);
  });
  test("wheel direction and pinch sensitivity", () => {
    expect(wheelFactor(-100, false)).toBeGreaterThan(1);
    expect(wheelFactor(100, false)).toBeLessThan(1);
    expect(Math.abs(Math.log(wheelFactor(5, true)))).toBeGreaterThan(
      Math.abs(Math.log(wheelFactor(5, false))),
    );
  });
  test("pdf src replaces any existing fragment", () => {
    expect(pdfSrc("/a.pdf#page=3", 2)).toBe("/a.pdf#page=2&view=FitH");
  });
});
