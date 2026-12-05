import { describe, expect, test } from "vitest";

import {
  canZoom,
  formatZoom,
  isFitZoom,
  stepZoom,
  zoomSteps,
} from "@/registry/bases/radix/components/zoom-controls-logic";

describe("zoom", () => {
  test("steps through presets and stops at ends", () => {
    expect(stepZoom(1, 1)).toBe(1.5);
    expect(stepZoom(1, -1)).toBe(0.75);
    expect(stepZoom(8, 1)).toBe(8);
    expect(stepZoom(4, 1)).toBe(6);
    expect(stepZoom(0.5, -1)).toBe(0.5);
  });
  test("off-preset values move to the next preset", () => {
    expect(stepZoom(1.2, 1)).toBe(1.5);
    expect(stepZoom(1.2, -1)).toBe(1);
  });
  test("canZoom reflects the ends", () => {
    expect(canZoom(8, 1)).toBe(false);
    expect(canZoom(1, 1)).toBe(true);
    expect(canZoom(0.5, -1)).toBe(false);
  });
  test("formats", () => expect(formatZoom(0.75)).toBe("75%"));
  test("fit scale is a step of its own", () => {
    expect(zoomSteps(0.6)).toContain(0.6);
    expect(stepZoom(0.5, 1, 0.6)).toBe(0.6);
    expect(stepZoom(0.6, 1, 0.6)).toBe(0.75);
    expect(stepZoom(0.75, -1, 0.6)).toBe(0.6);
    // a fit that equals a preset adds nothing.
    expect(zoomSteps(1).length).toBe(zoomSteps().length);
    // fit below the smallest preset becomes the floor.
    expect(canZoom(0.3, -1, 0.3)).toBe(false);
    expect(stepZoom(0.5, -1, 0.3)).toBe(0.3);
  });
  test("isFitZoom", () => {
    expect(isFitZoom(0.6, 0.6)).toBe(true);
    expect(isFitZoom(0.7, 0.6)).toBe(false);
    expect(isFitZoom(1)).toBe(false);
  });
});
